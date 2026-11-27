import { randomUUID } from 'node:crypto';
import { HttpStatus, Injectable } from '@nestjs/common';
import { AppError } from '../../common/app-error.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { StorageService } from '../../storage/storage.service.js';
import { AuditService } from '../audit/audit.service.js';
import { AdminExpensesService } from './admin-expenses.service.js';
import { expenseView } from './expense-view.js';
import { detectReceiptType, RECEIPT_EXTENSIONS } from './receipt-file.js';

@Injectable()
export class ExpenseReceiptsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    private readonly audit: AuditService,
    private readonly expenses: AdminExpensesService,
  ) {}

  async upload(id: string, file: Buffer, actorId: string, ip: string | null) {
    this.storage.assertConfigured();
    const type = detectReceiptType(file);
    if (!type) throw new AppError(HttpStatus.UNSUPPORTED_MEDIA_TYPE, 'INVALID_RECEIPT', 'El archivo no es un PDF ni una imagen JPG, PNG o WebP válida.');
    const before = await this.expenses.find(this.prisma, id);
    if (before.status === 'PENDING')
      throw new AppError(HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR', 'Primero marca el gasto como pagado; el comprobante se sube con el pago.');
    const key = `platform/expenses/${id}-${randomUUID()}.${RECEIPT_EXTENSIONS[type]}`;
    await this.storage.put(key, file, type);
    const after = await this.prisma.$transaction(async (tx) => {
      const row = await tx.platformExpense.update({ where: { id }, data: { receiptKey: key, receiptType: type }, select: { id: true } });
      await this.audit.record(
        {
          actorId,
          action: 'EXPENSE_RECEIPT_UPLOADED',
          entityType: 'PlatformExpense',
          entityId: id,
          after: { receiptType: type, replaced: Boolean(before.receiptKey) },
          ip,
        },
        tx,
      );
      return row;
    });
    await this.discard(before.receiptKey);
    return expenseView(await this.expenses.find(this.prisma, after.id));
  }

  async url(id: string) {
    const row = await this.expenses.find(this.prisma, id);
    if (!row.receiptKey) throw new AppError(HttpStatus.NOT_FOUND, 'RECEIPT_NOT_FOUND', 'Este gasto no tiene comprobante.');
    const url = await this.storage.privateFileUrl(row.receiptKey);
    if (!url) throw new AppError(HttpStatus.SERVICE_UNAVAILABLE, 'RECEIPT_NOT_FOUND', 'El almacenamiento no está configurado.');
    return { url, type: row.receiptType };
  }

  async discard(key: string | null): Promise<void> {
    if (key) await this.storage.deleteMany([key]).catch(() => undefined);
  }
}
