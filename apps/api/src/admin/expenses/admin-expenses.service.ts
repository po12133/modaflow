import { HttpStatus, Injectable } from '@nestjs/common';
import { AppError } from '../../common/app-error.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { ResolvedPeriod } from '../../reports/report-period.types.js';
import { numericCents } from '../admin-metrics.js';
import { AuditService } from '../audit/audit.service.js';
import type { CreateExpenseDto, ExpenseCategoryCode, UpdateExpenseDto } from './dto.js';
import { aiCredit, isOpenEndedCredit } from './expense-ai.js';
import { categoryBillingError, defaultBilling, type ExpenseCategoryCode as Category } from './expense-categories.js';
import { summarizeExpenses } from './expense-math.js';
import { expenseMoney, type MoneyInput } from './expense-money.js';
import { normalizeSchedule, type ScheduleInput, scheduleError, type StatusCode } from './expense-schedule.js';
import { auditSnapshot, dateOnly, EXPENSE_SELECT, type ExpenseRow, expenseView, invalid, rowSchedule, scheduleData } from './expense-view.js';

export function checkedSchedule(input: ScheduleInput, category: Category) {
  const error = categoryBillingError(category, input.billing) ?? scheduleError(input);
  if (error) throw invalid(error);
  return scheduleData(normalizeSchedule(input));
}

export function checkedAi(category: Category, aiProvider: string | null | undefined, creditUsd: string | null | undefined) {
  const res = aiCredit(category, aiProvider, creditUsd);
  if (!res.ok) throw invalid(res.error);
  return res.value;
}

export function checkedMoney(status: StatusCode, input: MoneyInput, estimatedAmount: string | null = null) {
  const res = expenseMoney(status, input, estimatedAmount);
  if (!res.ok) throw invalid(res.error);
  return res.value;
}

@Injectable()
export class AdminExpensesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async list(p: ResolvedPeriod, category?: ExpenseCategoryCode) {
    const [rows, revenue] = await Promise.all([
      this.prisma.platformExpense.findMany({
        where: { status: 'PAID', spentOn: { gte: dateOnly(p.from), lte: dateOnly(p.to) } },
        orderBy: [{ spentOn: 'desc' }, { createdAt: 'desc' }],
        select: EXPENSE_SELECT,
      }),
      this.prisma.planChangeRequest.aggregate({
        where: { status: 'APPROVED', reviewedAt: { gte: p.start, lt: p.end } },
        _sum: { amountConfirmed: true },
        _count: true,
      }),
    ]);
    const summary = summarizeExpenses(
      numericCents(revenue._sum.amountConfirmed?.toFixed(2)),
      rows.map((r) => ({ category: r.category, bobCents: numericCents(r.amountBob?.toFixed(2)) })),
    );
    return {
      summary: { ...summary, approvedPayments: revenue._count },
      items: rows.filter((r) => !category || r.category === category).map(expenseView),
    };
  }

  async create(dto: CreateExpenseDto, actorId: string, ip: string | null, onPaid?: (tx: Prisma.TransactionClient, row: ExpenseRow) => Promise<unknown>) {
    const status = dto.status ?? 'PAID';
    const ai = checkedAi(dto.category, dto.aiProvider, dto.creditUsd);
    const openEnded = isOpenEndedCredit(ai.aiProvider);
    const schedule = checkedSchedule(
      {
        ...dto,
        status,
        billing: dto.billing ?? defaultBilling(dto.category),
        openEnded,
        serviceFrom: openEnded ? (dto.serviceFrom ?? dto.spentOn) : dto.serviceFrom,
      },
      dto.category,
    );
    const money = checkedMoney(status, dto);
    return this.prisma.$transaction(async (tx) => {
      if (dto.renewsId) await this.closeRenewed(tx, dto.renewsId, actorId, ip);
      const row = await tx.platformExpense.create({
        data: {
          ...schedule,
          ...ai,
          concept: dto.concept,
          category: dto.category,
          provider: dto.provider ?? null,
          currency: dto.currency,
          note: dto.note ?? null,
          ...money,
          createdById: actorId,
        },
        select: EXPENSE_SELECT,
      });
      await this.audit.record(
        {
          actorId,
          action: 'EXPENSE_CREATED',
          entityType: 'PlatformExpense',
          entityId: row.id,
          after: { ...auditSnapshot(row), renewsId: dto.renewsId ?? null },
          ip,
        },
        tx,
      );
      if (onPaid && row.status === 'PAID') await onPaid(tx, row);
      return expenseView(row);
    });
  }

  async update(id: string, dto: UpdateExpenseDto, actorId: string, ip: string | null) {
    return this.prisma.$transaction(async (tx) => {
      const before = await this.find(tx, id);
      const current = rowSchedule(before);
      const patch = Object.fromEntries(Object.entries(dto).filter(([, v]) => v !== undefined)) as UpdateExpenseDto;
      const category = dto.category ?? before.category;
      const ai = checkedAi(
        category,
        dto.aiProvider !== undefined ? dto.aiProvider : before.aiProvider,
        dto.creditUsd !== undefined ? dto.creditUsd : before.creditUsd?.toFixed(2),
      );
      const openEnded = isOpenEndedCredit(ai.aiProvider);
      const merged = { ...current, ...patch, status: before.status, billing: dto.billing ?? before.billing, openEnded };
      const schedule = checkedSchedule({ ...merged, serviceFrom: openEnded ? (merged.serviceFrom ?? merged.spentOn) : merged.serviceFrom }, category);
      const currency = dto.currency ?? before.currency;
      const money = checkedMoney(
        before.status,
        {
          amount: dto.amount ?? (before.status === 'PENDING' ? before.estimatedAmount : before.amount)!.toFixed(2),
          currency,
          exchangeRate: dto.exchangeRate !== undefined ? dto.exchangeRate : before.exchangeRate?.toString(),
        },
        before.estimatedAmount?.toFixed(2) ?? null,
      );
      const rescheduled = schedule.billing !== before.billing || schedule.serviceTo?.getTime() !== before.serviceTo?.getTime();
      const after = await tx.platformExpense.update({
        where: { id },
        data: {
          ...(dto.concept !== undefined && { concept: dto.concept }),
          ...(dto.category !== undefined && { category: dto.category }),
          ...(dto.provider !== undefined && { provider: dto.provider }),
          ...(dto.note !== undefined && { note: dto.note }),
          ...schedule,
          ...ai,
          ...((rescheduled || schedule.billing === 'ONE_TIME') && { reminderClosedAt: null }),
          currency,
          ...money,
        },
        select: EXPENSE_SELECT,
      });
      await this.audit.record(
        { actorId, action: 'EXPENSE_UPDATED', entityType: 'PlatformExpense', entityId: id, before: auditSnapshot(before), after: auditSnapshot(after), ip },
        tx,
      );
      return expenseView(after);
    });
  }

  private async closeRenewed(tx: Prisma.TransactionClient, id: string, actorId: string, ip: string | null) {
    const previous = await this.find(tx, id);
    if (previous.billing !== 'PREPAID') throw invalid({ field: 'renewsId', message: 'Solo se renuevan gastos prepago.' });
    if (previous.reminderClosedAt) throw invalid({ field: 'renewsId', message: 'Ese pago ya se renovó.' });
    const after = await tx.platformExpense.update({ where: { id }, data: { reminderClosedAt: new Date() }, select: EXPENSE_SELECT });
    await this.audit.record(
      { actorId, action: 'EXPENSE_RENEWED', entityType: 'PlatformExpense', entityId: id, before: auditSnapshot(previous), after: auditSnapshot(after), ip },
      tx,
    );
  }

  async remove(id: string, actorId: string, ip: string | null): Promise<string | null> {
    return this.prisma.$transaction(async (tx) => {
      const before = await this.find(tx, id);
      await tx.platformExpense.delete({ where: { id } });
      await this.audit.record({ actorId, action: 'EXPENSE_DELETED', entityType: 'PlatformExpense', entityId: id, before: auditSnapshot(before), ip }, tx);
      return before.receiptKey;
    });
  }

  async find(db: Pick<PrismaService, 'platformExpense'>, id: string): Promise<ExpenseRow> {
    const row = await db.platformExpense.findUnique({ where: { id }, select: EXPENSE_SELECT });
    if (!row) throw new AppError(HttpStatus.NOT_FOUND, 'EXPENSE_NOT_FOUND', 'No se encontró el gasto.');
    return row;
  }
}
