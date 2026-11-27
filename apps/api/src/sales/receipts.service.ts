import { Injectable } from '@nestjs/common';
import { generateToken } from '../common/crypto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { receiptNotFound, saleNotFound } from './sale-rules.js';
import { receiptView, SALE_DETAIL_INCLUDE } from './sale-views.js';

const TOKEN = /^[A-Za-z0-9_-]{20,64}$/;

@Injectable()
export class ReceiptsService {
  constructor(private readonly prisma: PrismaService) {}

  async receipt(tenantId: string, id: string) {
    const sale = await this.prisma.sale.findFirst({ where: { id, tenantId }, include: SALE_DETAIL_INCLUDE });
    if (!sale) throw saleNotFound();
    return receiptView(sale, false);
  }

  /** Public receipt by capability token: no internal ids, seller first name only. */
  async publicReceipt(token: string) {
    if (!TOKEN.test(token)) throw receiptNotFound();
    const sale = await this.prisma.sale.findUnique({ where: { receiptToken: token }, include: SALE_DETAIL_INCLUDE });
    if (!sale) throw receiptNotFound();
    return receiptView(sale, true);
  }

  /** Creates (or returns) the random public link token for sharing the receipt. */
  async createReceiptLink(tenantId: string, id: string) {
    const sale = await this.prisma.sale.findFirst({ where: { id, tenantId }, select: { id: true, receiptToken: true } });
    if (!sale) throw saleNotFound();
    if (sale.receiptToken) return { token: sale.receiptToken, path: `/boleta/${sale.receiptToken}` };
    const token = generateToken(24);
    await this.prisma.sale.updateMany({ where: { id, tenantId, receiptToken: null }, data: { receiptToken: token } });
    const saved = await this.prisma.sale.findUniqueOrThrow({ where: { id }, select: { receiptToken: true } });
    return { token: saved.receiptToken!, path: `/boleta/${saved.receiptToken}` };
  }

  async revokeReceiptLink(tenantId: string, id: string) {
    const result = await this.prisma.sale.updateMany({ where: { id, tenantId }, data: { receiptToken: null } });
    if (result.count === 0) throw saleNotFound();
  }
}
