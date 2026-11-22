import { HttpStatus, Injectable } from '@nestjs/common';
import { AppError } from '../../common/app-error.js';
import { addDays, DEFAULT_TIMEZONE, formatLocalDate, localDateOf } from '../../common/zoned-time.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AuditService } from '../audit/audit.service.js';
import { daysUntil } from './expense-math.js';
import { AdminExpensesService } from './admin-expenses.service.js';
import { auditSnapshot, dateOnly, EXPENSE_SELECT, expenseView } from './expense-view.js';

export const REMINDER_WINDOW_DAYS = 7;

@Injectable()
export class ExpenseRemindersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly expenses: AdminExpensesService,
  ) {}

  async due() {
    const today = localDateOf(new Date(), DEFAULT_TIMEZONE);
    const todayText = formatLocalDate(today);
    const rows = await this.prisma.platformExpense.findMany({
      where: { billing: { not: 'ONE_TIME' }, reminderClosedAt: null, dueOn: { lte: dateOnly(formatLocalDate(addDays(today, REMINDER_WINDOW_DAYS))) } },
      orderBy: [{ dueOn: 'asc' }, { createdAt: 'asc' }],
      select: EXPENSE_SELECT,
    });
    return {
      today: todayText,
      windowDays: REMINDER_WINDOW_DAYS,
      items: rows.map((r) => {
        const view = expenseView(r);
        return { ...view, daysLeft: daysUntil(view.dueOn!, todayText) };
      }),
    };
  }

  async close(id: string, actorId: string, ip: string | null) {
    return this.prisma.$transaction(async (tx) => {
      const before = await this.expenses.find(tx, id);
      if (before.billing === 'ONE_TIME') throw new AppError(HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR', 'Este gasto no tiene recordatorio.');
      if (before.reminderClosedAt) return expenseView(before);
      const after = await tx.platformExpense.update({ where: { id }, data: { reminderClosedAt: new Date() }, select: EXPENSE_SELECT });
      await this.audit.record({ actorId, action: 'EXPENSE_REMINDER_CLOSED', entityType: 'PlatformExpense', entityId: id, before: auditSnapshot(before), after: auditSnapshot(after), ip }, tx);
      return expenseView(after);
    });
  }
}
