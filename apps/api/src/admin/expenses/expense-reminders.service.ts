import { Injectable } from '@nestjs/common';
import { addDays, DEFAULT_TIMEZONE, formatLocalDate, localDateOf } from '../../common/zoned-time.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AuditService } from '../audit/audit.service.js';
import { daysUntil } from './expense-math.js';
import { MAX_REMIND_DAYS } from './expense-schedule.js';
import { AdminExpensesService } from './admin-expenses.service.js';
import { auditSnapshot, dateOnly, EXPENSE_SELECT, expenseView, invalid } from './expense-view.js';

export const REMINDER_WINDOW_DAYS = 7;

export function todayText() {
  return formatLocalDate(localDateOf(new Date(), DEFAULT_TIMEZONE));
}

@Injectable()
export class ExpenseRemindersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly expenses: AdminExpensesService,
  ) {}

  async due() {
    const today = todayText();
    const horizon = dateOnly(formatLocalDate(addDays(localDateOf(new Date(), DEFAULT_TIMEZONE), MAX_REMIND_DAYS)));
    const [renewals, bills] = await Promise.all([
      this.prisma.platformExpense.findMany({
        where: { billing: 'PREPAID', reminderClosedAt: null, remindDays: { not: null }, serviceTo: { lte: horizon } },
        orderBy: [{ serviceTo: 'asc' }, { createdAt: 'asc' }],
        select: EXPENSE_SELECT,
      }),
      this.prisma.platformExpense.findMany({ where: { status: 'PENDING' }, orderBy: [{ dueOn: 'asc' }, { createdAt: 'asc' }], select: EXPENSE_SELECT }),
    ]);
    const withDays = (rows: typeof bills, date: (v: ReturnType<typeof expenseView>) => string) =>
      rows.map((r) => {
        const view = expenseView(r);
        const daysLeft = daysUntil(date(view), today);
        return { ...view, daysLeft, notify: view.remindDays !== null && daysLeft <= view.remindDays };
      });
    return {
      today,
      windowDays: REMINDER_WINDOW_DAYS,
      renewals: withDays(renewals, (v) => v.serviceTo!).filter((r) => r.notify),
      bills: withDays(bills, (v) => v.dueOn!),
    };
  }

  async close(id: string, actorId: string, ip: string | null) {
    return this.prisma.$transaction(async (tx) => {
      const before = await this.expenses.find(tx, id);
      if (before.billing !== 'PREPAID') throw invalid({ field: 'id', message: 'Este gasto no tiene recordatorio de renovación.' });
      if (before.reminderClosedAt) return expenseView(before);
      const after = await tx.platformExpense.update({ where: { id }, data: { reminderClosedAt: new Date() }, select: EXPENSE_SELECT });
      await this.audit.record(
        {
          actorId,
          action: 'EXPENSE_REMINDER_CLOSED',
          entityType: 'PlatformExpense',
          entityId: id,
          before: auditSnapshot(before),
          after: auditSnapshot(after),
          ip,
        },
        tx,
      );
      return expenseView(after);
    });
  }
}
