import { HttpStatus, Injectable } from '@nestjs/common';
import { AppError } from '../common/app-error.js';
import { Prisma } from '../generated/prisma/client.js';
import type { InventoryMovementType } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { EntitlementsService } from '../subscriptions/entitlements.service.js';
import { InventoryQueryService } from './inventory-query.service.js';
import type { LockedVariant, MovementInput, StockChange } from './inventory-types.js';

export type { LockedVariant, MovementInput, StockChange } from './inventory-types.js';

const INCREASES: ReadonlySet<InventoryMovementType> = new Set(['INITIAL', 'STOCK_IN', 'ADJUSTMENT_IN', 'SALE_CANCEL']);

@Injectable()
export class InventoryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly entitlements: EntitlementsService,
    private readonly query: InventoryQueryService,
  ) {}

  /**
   * Records a stock movement. The variant and its product are locked
   * (SELECT ... FOR UPDATE) so concurrent movements are serialized and stock
   * can never go below zero; variant stock, product total and the ledger row
   * change in the same transaction. Retrying with the same idempotency key
   * returns the original movement instead of applying it twice.
   */
  async move(tenantId: string, userId: string, input: MovementInput) {
    await this.entitlements.assertOperational(tenantId);
    try {
      const id = await this.prisma.$transaction(async (tx) => {
        const existing = await tx.inventoryMovement.findUnique({
          where: { tenantId_idempotencyKey: { tenantId, idempotencyKey: input.idempotencyKey } },
          select: { id: true },
        });
        if (existing) return existing.id;

        const locked = await this.lockVariants(tx, tenantId, [input.variantId]);
        const variant = locked.get(input.variantId);
        if (!variant) {
          throw new AppError(HttpStatus.NOT_FOUND, 'VARIANT_NOT_FOUND', 'No se encontró la prenda o talla.');
        }
        if (variant.productStatus !== 'ACTIVE') {
          throw new AppError(HttpStatus.NOT_FOUND, 'VARIANT_NOT_FOUND', 'El producto fue eliminado.');
        }
        return this.applyLocked(tx, tenantId, userId, variant, input);
      });
      return this.query.getMovement(tenantId, id);
    } catch (error) {
      // Two simultaneous retries with the same key: the loser returns the winner's movement.
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        const existing = await this.prisma.inventoryMovement.findUnique({
          where: { tenantId_idempotencyKey: { tenantId, idempotencyKey: input.idempotencyKey } },
          select: { id: true },
        });
        if (existing) return this.query.getMovement(tenantId, existing.id);
      }
      throw error;
    }
  }

  /**
   * Locks the given variants and their products for the rest of the
   * transaction. Lock order is always products (by id) then variants (by id),
   * the same for manual movements, sales and cancellations, so concurrent
   * operations on overlapping garments queue instead of deadlocking.
   * Only rows of `tenantId` are returned.
   */
  async lockVariants(tx: Prisma.TransactionClient, tenantId: string, variantIds: string[]): Promise<Map<string, LockedVariant>> {
    const ids = [...new Set(variantIds)];
    if (ids.length === 0) return new Map();
    const products = await tx.$queryRaw<
      {
        id: string;
        status: string;
        name: string;
        sale_price: string;
        purchase_price: string | null;
        category_id: string | null;
        category_name: string | null;
      }[]
    >`
      SELECT p.id, p.status, p.name, p.sale_price::text AS sale_price, p.purchase_price::text AS purchase_price,
             c.id AS category_id, c.name AS category_name
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.tenant_id = ${tenantId}::uuid
        AND p.id IN (SELECT v.product_id FROM product_variants v WHERE v.tenant_id = ${tenantId}::uuid AND v.id = ANY(${ids}::uuid[]))
      ORDER BY p.id
      FOR UPDATE OF p`;
    const variants = await tx.$queryRaw<{ id: string; product_id: string; stock: number; sku: string; size: string | null; color: string | null }[]>`
      SELECT v.id, v.product_id, v.stock, v.sku, v.size, v.color
      FROM product_variants v
      WHERE v.tenant_id = ${tenantId}::uuid AND v.id = ANY(${ids}::uuid[])
      ORDER BY v.id
      FOR UPDATE`;
    const byProduct = new Map(products.map((p) => [p.id, p]));
    const result = new Map<string, LockedVariant>();
    for (const v of variants) {
      const p = byProduct.get(v.product_id)!;
      result.set(v.id, {
        id: v.id,
        productId: v.product_id,
        stock: v.stock,
        sku: v.sku,
        size: v.size,
        color: v.color,
        productStatus: p.status,
        productName: p.name,
        salePrice: p.sale_price,
        purchasePrice: p.purchase_price,
        categoryId: p.category_id,
        categoryName: p.category_name,
      });
    }
    return result;
  }

  /**
   * Applies one stock change to a variant locked with lockVariants: updates
   * variant stock and product total and appends the ledger row. Rejects
   * changes that would make stock negative. Mutates `variant.stock` so several
   * changes on the same locked variant stay consistent.
   */
  async applyLocked(tx: Prisma.TransactionClient, tenantId: string, userId: string, variant: LockedVariant, change: StockChange): Promise<string> {
    const delta = INCREASES.has(change.type) ? change.quantity : -change.quantity;
    const stockAfter = variant.stock + delta;
    if (stockAfter < 0) {
      throw new AppError(
        HttpStatus.CONFLICT,
        'INSUFFICIENT_STOCK',
        `Solo hay ${variant.stock} ${variant.stock === 1 ? 'unidad' : 'unidades'} disponibles de ${variant.productName}${variant.size ? ` (${variant.size})` : ''}.`,
        { available: variant.stock, variantId: variant.id },
      );
    }
    await tx.productVariant.update({ where: { id: variant.id }, data: { stock: stockAfter } });
    await tx.product.update({ where: { id: variant.productId }, data: { totalStock: { increment: delta } } });
    const movement = await tx.inventoryMovement.create({
      data: {
        tenantId,
        productId: variant.productId,
        variantId: variant.id,
        userId,
        type: change.type,
        quantity: change.quantity,
        stockBefore: variant.stock,
        stockAfter,
        reason: change.reason ?? null,
        reference: change.reference ?? null,
        idempotencyKey: change.idempotencyKey ?? null,
        saleId: change.saleId ?? null,
      },
      select: { id: true },
    });
    variant.stock = stockAfter;
    return movement.id;
  }
}
