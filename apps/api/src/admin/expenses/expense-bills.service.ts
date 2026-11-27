import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AuditService } from '../audit/audit.service.js';
import { AdminExpensesService, checkedMoney } from './admin-expenses.service.js';
import type { PayExpenseDto } from './dto.js';
import { isRealDate } from './expense-math.js';
import { nextBill } from './expense-schedule.js';
import { auditSnapshot, dateOnly, EXPENSE_SELECT, type ExpenseRow, expenseView, invalid, isoDate } from './expense-view.js';

@Injectable()
export class ExpenseBillsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly expenses: AdminExpensesService,
  ) {}

  async pay(id: string, dto: PayExpenseDto, actorId: string, ip: string | null) {
    if (!isRealDate(dto.spentOn)) throw invalid({ field: 'spentOn', message: 'Fecha de pago no válida.' });
    return this.prisma.$transaction(async (tx) => {
      const before = await this.expenses.find(tx, id);
      if (before.status !== 'PENDING') throw invalid({ field: 'status', message: 'Este gasto ya está pagado.' });
      const money = checkedMoney('PAID', dto, before.estimatedAmount!.toFixed(2));
      const after = await tx.platformExpense.update({
        where: { id },
        data: { status: 'PAID', spentOn: dateOnly(dto.spentOn), currency: dto.currency, ...money, ...(dto.note !== undefined && { note: dto.note }) },
        select: EXPENSE_SELECT,
      });
      await this.audit.record(
        { actorId, action: 'EXPENSE_PAID', entityType: 'PlatformExpense', entityId: id, before: auditSnapshot(before), after: auditSnapshot(after), ip },
        tx,
      );
      const next = await this.scheduleNext(tx, after, actorId, ip);
      return { expense: expenseView(after), next: next && expenseView(next) };
    });
  }

  readonly scheduleNext = async (tx: Prisma.TransactionClient, paid: ExpenseRow, actorId: string, ip: string | null): Promise<ExpenseRow | null> => {
    if (paid.billing !== 'POSTPAID' || !paid.repeatMonths || !paid.serviceFrom || !paid.serviceTo || !paid.dueOn) return null;
    const dates = nextBill({
      serviceFrom: isoDate(paid.serviceFrom)!,
      serviceTo: isoDate(paid.serviceTo)!,
      dueOn: isoDate(paid.dueOn)!,
      repeatMonths: paid.repeatMonths,
    });
    const exists = await tx.platformExpense.findFirst({
      where: { billing: 'POSTPAID', concept: paid.concept, serviceFrom: dateOnly(dates.serviceFrom) },
      select: { id: true },
    });
    if (exists) return null;
    const row = await tx.platformExpense.create({
      data: {
        status: 'PENDING',
        billing: 'POSTPAID',
        repeatMonths: paid.repeatMonths,
        remindDays: paid.remindDays,
        serviceFrom: dateOnly(dates.serviceFrom),
        serviceTo: dateOnly(dates.serviceTo),
        dueOn: dateOnly(dates.dueOn),
        concept: paid.concept,
        category: paid.category,
        provider: paid.provider,
        currency: paid.currency,
        estimatedAmount: paid.amount,
        createdById: actorId,
      },
      select: EXPENSE_SELECT,
    });
    await this.audit.record(
      { actorId, action: 'EXPENSE_BILL_SCHEDULED', entityType: 'PlatformExpense', entityId: row.id, after: { ...auditSnapshot(row), previousId: paid.id }, ip },
      tx,
    );
    return row;
  };
}
