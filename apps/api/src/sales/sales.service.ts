import { HttpStatus, Injectable, Logger } from '@nestjs/common';
import { AppError } from '../common/app-error.js';
import { Prisma } from '../generated/prisma/client.js';
import { InventoryService } from '../inventory/inventory.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { EntitlementsService } from '../subscriptions/entitlements.service.js';
import type { CancelSaleDto, CartDto, CreateSaleDto } from './dto.js';
import { allocateGeneralDiscount, formatSaleNumber, fromCents, toCents } from './sale-math.js';
import { assertUniqueVariants, changeFor, computeTotals, insufficientStock, previewIssues, saleNotFound, unavailable } from './sale-rules.js';
import { type PricedLine, saleItemRows, totalsView } from './sale-views.js';
import { SalesQueryService } from './sales-query.service.js';

type Tx = Prisma.TransactionClient;

export const SALE_CANCEL_ROLES = ['OWNER'] as const;

@Injectable()
export class SalesService {
  private readonly logger = new Logger(SalesService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly entitlements: EntitlementsService,
    private readonly inventory: InventoryService,
    private readonly query: SalesQueryService,
  ) {}

  async preview(tenantId: string, dto: CartDto) {
    assertUniqueVariants(dto);
    const variants = await this.prisma.productVariant.findMany({
      where: { tenantId, id: { in: dto.items.map((i) => i.variantId) } },
      select: {
        id: true,
        productId: true,
        sku: true,
        size: true,
        color: true,
        stock: true,
        product: { select: { name: true, salePrice: true, status: true } },
      },
    });
    const byId = new Map(variants.map((v) => [v.id, v]));
    const lines: PricedLine[] = dto.items.map((item, i) => {
      const v = byId.get(item.variantId);
      if (!v) throw unavailable(i);
      return {
        variant: {
          id: v.id,
          productId: v.productId,
          productName: v.product.name,
          sku: v.sku,
          size: v.size,
          color: v.color,
          stock: v.stock,
          salePrice: v.product.salePrice.toFixed(2),
          productStatus: v.product.status,
        },
        quantity: item.quantity,
        discount: item.discount,
      };
    });
    const totals = computeTotals(lines, dto);
    const change = changeFor(dto, totals);
    const issues = previewIssues(lines);
    return { ...totalsView(lines, totals, dto), change, issues, canConfirm: issues.length === 0 };
  }

  async create(tenantId: string, userId: string, dto: CreateSaleDto) {
    assertUniqueVariants(dto);
    const existing = await this.prisma.sale.findUnique({
      where: { tenantId_idempotencyKey: { tenantId, idempotencyKey: dto.idempotencyKey } },
      select: { id: true },
    });
    if (existing) return this.query.get(tenantId, existing.id);

    await this.entitlements.assertFeature(tenantId, 'inventoryAndSales');

    let saleId: string;
    try {
      saleId = await this.prisma.$transaction(async (tx) => {
        const locked = await this.inventory.lockVariants(
          tx,
          tenantId,
          dto.items.map((i) => i.variantId),
        );
        const lines: PricedLine[] = dto.items.map((item, i) => {
          const variant = locked.get(item.variantId);
          if (!variant || variant.productStatus !== 'ACTIVE') throw unavailable(i);
          return { variant, quantity: item.quantity, discount: item.discount };
        });
        const totals = computeTotals(lines, dto);
        const nets = allocateGeneralDiscount(
          totals.lines.map((l) => l.lineTotalCents),
          totals.discountCents,
        );
        const cash = changeFor(dto, totals);
        const short = lines.find((line) => line.variant.stock < line.quantity);
        if (short) throw insufficientStock(short);

        const number = await this.nextSaleNumber(tx, tenantId);
        const store = await tx.store.findFirst({ where: { tenantId }, orderBy: { createdAt: 'asc' }, select: { id: true } });
        if (!store) throw new AppError(HttpStatus.NOT_FOUND, 'STORE_NOT_FOUND', 'No se encontró la tienda.');

        const sale = await tx.sale.create({
          data: {
            tenantId,
            storeId: store.id,
            number,
            sellerId: userId,
            subtotal: fromCents(totals.subtotalCents),
            itemsDiscount: fromCents(totals.itemsDiscountCents),
            discountType: dto.discount?.type ?? null,
            discountValue: dto.discount ? fromCents(toCents(dto.discount.value)) : null,
            discountAmount: fromCents(totals.discountCents),
            total: fromCents(totals.totalCents),
            unitCount: totals.units,
            paymentMethod: dto.paymentMethod,
            paymentConfirmed: true,
            amountReceived: cash ? fromCents(cash.receivedCents) : null,
            changeGiven: cash ? fromCents(cash.changeCents) : null,
            idempotencyKey: dto.idempotencyKey,
            items: { create: saleItemRows(tenantId, lines, totals, nets, locked) },
          },
          select: { id: true },
        });

        for (const line of lines) {
          await this.inventory.applyLocked(tx, tenantId, userId, locked.get(line.variant.id)!, {
            type: 'SALE',
            quantity: line.quantity,
            reason: `Venta ${formatSaleNumber(number)}`,
            saleId: sale.id,
          });
        }
        return sale.id;
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        const saved = await this.prisma.sale.findUnique({
          where: { tenantId_idempotencyKey: { tenantId, idempotencyKey: dto.idempotencyKey } },
          select: { id: true },
        });
        if (saved) return this.query.get(tenantId, saved.id);
      }
      throw error;
    }
    this.logger.log(`Sale ${saleId} confirmed (tenant ${tenantId})`);
    return this.query.get(tenantId, saleId);
  }

  async cancel(tenantId: string, userId: string, id: string, dto: CancelSaleDto) {
    await this.entitlements.assertOperational(tenantId);
    await this.prisma.$transaction(async (tx) => {
      const rows = await tx.$queryRaw<{ id: string; status: string; number: number }[]>`
        SELECT id, status, number FROM sales WHERE id = ${id}::uuid AND tenant_id = ${tenantId}::uuid FOR UPDATE`;
      const sale = rows[0];
      if (!sale) throw saleNotFound();
      if (sale.status === 'CANCELED') {
        const previous = await tx.saleCancellation.findUnique({ where: { saleId: id }, select: { idempotencyKey: true } });
        if (dto.idempotencyKey && previous?.idempotencyKey === dto.idempotencyKey) return;
        throw new AppError(HttpStatus.CONFLICT, 'SALE_ALREADY_CANCELED', 'Esta venta ya fue anulada.');
      }

      const items = await tx.saleItem.findMany({ where: { saleId: id }, orderBy: { position: 'asc' } });
      const locked = await this.inventory.lockVariants(
        tx,
        tenantId,
        items.map((i) => i.variantId),
      );
      let restocked = 0;
      for (const item of items) {
        const variant = locked.get(item.variantId);
        if (!variant) continue;
        await this.inventory.applyLocked(tx, tenantId, userId, variant, {
          type: 'SALE_CANCEL',
          quantity: item.quantity,
          reason: `Anulación de ${formatSaleNumber(sale.number)}`,
          saleId: id,
        });
        restocked += item.quantity;
      }
      await tx.sale.update({ where: { id }, data: { status: 'CANCELED', canceledAt: new Date() } });
      await tx.saleCancellation.create({
        data: {
          saleId: id,
          tenantId,
          userId,
          reason: dto.reason,
          notes: dto.notes ?? null,
          restockedUnits: restocked,
          idempotencyKey: dto.idempotencyKey ?? null,
        },
      });
    });
    return this.query.get(tenantId, id);
  }

  private async nextSaleNumber(tx: Tx, tenantId: string): Promise<number> {
    const rows = await tx.$queryRaw<{ sale_seq: number }[]>`
      UPDATE tenants SET sale_seq = sale_seq + 1 WHERE id = ${tenantId}::uuid RETURNING sale_seq`;
    return rows[0]!.sale_seq;
  }
}
