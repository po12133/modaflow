import { Injectable } from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { stockStatus } from '../products/product-rules.js';
import { ProductsService } from '../products/products.service.js';
import type { InventoryQueryDto, MovementsQueryDto } from './dto.js';
import { endOfDay, MOVEMENT_INCLUDE, toMovementView } from './inventory-views.js';

@Injectable()
export class InventoryQueryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly products: ProductsService,
  ) {}

  async stock(tenantId: string, q: InventoryQueryDto) {
    const page = q.page ?? 1;
    const pageSize = q.pageSize ?? 20;
    const where = this.products.buildWhere(tenantId, {
      search: q.search,
      categoryId: q.categoryId,
      availability: q.availability,
    });
    const active = { tenantId, status: 'ACTIVE' as const };
    const [total, rows, units, outOfStock, lowStock, productCount] = await this.prisma.$transaction([
      this.prisma.product.count({ where }),
      this.prisma.product.findMany({
        where,
        orderBy: [{ totalStock: 'asc' }, { name: 'asc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
        select: {
          id: true,
          sku: true,
          name: true,
          totalStock: true,
          lowStockThreshold: true,
          category: { select: { name: true } },
          variants: { select: { id: true, sku: true, size: true, color: true, stock: true }, orderBy: { createdAt: 'asc' } },
        },
      }),
      this.prisma.product.aggregate({ where: active, _sum: { totalStock: true } }),
      this.prisma.product.count({ where: { ...active, totalStock: 0 } }),
      this.prisma.product.count({
        where: { ...active, lowStockThreshold: { gt: 0 }, totalStock: { gt: 0, lte: this.prisma.product.fields.lowStockThreshold } },
      }),
      this.prisma.product.count({ where: active }),
    ]);
    return {
      summary: { products: productCount, units: units._sum.totalStock ?? 0, lowStock, outOfStock },
      items: rows.map((r) => ({
        id: r.id,
        sku: r.sku,
        name: r.name,
        category: r.category?.name ?? null,
        totalStock: r.totalStock,
        lowStockThreshold: r.lowStockThreshold,
        stockStatus: stockStatus(r.totalStock, r.lowStockThreshold),
        variants: r.variants,
      })),
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    };
  }

  async movements(tenantId: string, q: MovementsQueryDto) {
    const page = q.page ?? 1;
    const pageSize = q.pageSize ?? 30;
    const where: Prisma.InventoryMovementWhereInput = {
      tenantId,
      ...(q.productId ? { productId: q.productId } : {}),
      ...(q.variantId ? { variantId: q.variantId } : {}),
      ...(q.type ? { type: q.type } : {}),
      ...(q.from || q.to
        ? { createdAt: { ...(q.from ? { gte: new Date(q.from) } : {}), ...(q.to ? { lte: endOfDay(q.to) } : {}) } }
        : {}),
    };
    const [total, rows] = await this.prisma.$transaction([
      this.prisma.inventoryMovement.count({ where }),
      this.prisma.inventoryMovement.findMany({
        where,
        include: MOVEMENT_INCLUDE,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);
    return { items: rows.map(toMovementView), total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
  }

  async getMovement(tenantId: string, id: string) {
    const row = await this.prisma.inventoryMovement.findFirstOrThrow({ where: { id, tenantId }, include: MOVEMENT_INCLUDE });
    return toMovementView(row);
  }
}
