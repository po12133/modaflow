import { Injectable } from '@nestjs/common';
import { tenantTimezone } from '../common/tenant-timezone.js';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { ListSalesQueryDto } from './dto.js';
import { periodRange } from './sale-dates.js';
import { formatSaleNumber, parseSaleNumber } from './sale-math.js';
import { saleNotFound } from './sale-rules.js';
import { SALE_DETAIL_INCLUDE, saleView } from './sale-views.js';

@Injectable()
export class SalesQueryService {
  constructor(private readonly prisma: PrismaService) {}

  async list(tenantId: string, q: ListSalesQueryDto) {
    const page = q.page ?? 1;
    const pageSize = q.pageSize ?? 20;
    const range = periodRange(q.period, new Date(), q.from, q.to, await tenantTimezone(this.prisma, tenantId));
    const number = q.number ? parseSaleNumber(q.number) : null;
    if (q.number && number === null) {
      return { items: [], total: 0, page, pageSize, totalPages: 1, summary: { count: 0, total: '0.00' } };
    }
    const where: Prisma.SaleWhereInput = {
      tenantId,
      ...(range.gte || range.lt ? { createdAt: { ...(range.gte ? { gte: range.gte } : {}), ...(range.lt ? { lt: range.lt } : {}) } } : {}),
      ...(q.status ? { status: q.status } : {}),
      ...(q.paymentMethod ? { paymentMethod: q.paymentMethod } : {}),
      ...(number !== null ? { number } : {}),
    };
    const [total, rows, effective] = await this.prisma.$transaction([
      this.prisma.sale.count({ where }),
      this.prisma.sale.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }, { number: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
        select: {
          id: true,
          number: true,
          createdAt: true,
          total: true,
          unitCount: true,
          paymentMethod: true,
          status: true,
          seller: { select: { name: true } },
          items: { select: { productName: true, size: true }, orderBy: { position: 'asc' }, take: 3 },
        },
      }),
      this.prisma.sale.aggregate({ where: { ...where, status: 'COMPLETED' }, _sum: { total: true }, _count: true }),
    ]);
    return {
      items: rows.map((s) => ({
        id: s.id,
        number: formatSaleNumber(s.number),
        createdAt: s.createdAt,
        total: s.total.toFixed(2),
        unitCount: s.unitCount,
        paymentMethod: s.paymentMethod,
        status: s.status,
        seller: s.seller.name,
        preview: s.items.map((i) => (i.size ? `${i.productName} (${i.size})` : i.productName)),
      })),
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
      summary: { count: effective._count, total: (effective._sum.total ?? new Prisma.Decimal(0)).toFixed(2) },
    };
  }

  async get(tenantId: string, id: string) {
    const sale = await this.prisma.sale.findFirst({ where: { id, tenantId }, include: SALE_DETAIL_INCLUDE });
    if (!sale) throw saleNotFound();
    const movements = await this.prisma.inventoryMovement.findMany({
      where: { tenantId, saleId: sale.id },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      select: {
        id: true,
        type: true,
        quantity: true,
        stockBefore: true,
        stockAfter: true,
        createdAt: true,
        variant: { select: { sku: true, size: true, color: true } },
        product: { select: { id: true, name: true } },
        user: { select: { name: true } },
      },
    });
    return {
      ...saleView(sale),
      receiptPath: sale.receiptToken ? `/boleta/${sale.receiptToken}` : null,
      movements: movements.map((m) => ({ ...m, user: m.user.name })),
    };
  }
}
