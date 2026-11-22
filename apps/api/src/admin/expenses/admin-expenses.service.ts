import { HttpStatus, Injectable } from '@nestjs/common';
import { AppError } from '../../common/app-error.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { ResolvedPeriod } from '../../reports/report-period.types.js';
import { fromCents, toCents } from '../../sales/sale-math.js';
import { numericCents } from '../admin-metrics.js';
import { AuditService } from '../audit/audit.service.js';
import type { CreateExpenseDto, ExpenseCategoryCode, UpdateExpenseDto } from './dto.js';
import { type BillingCode, billingDates, billingDatesError, isRealDate, rateToScaled, summarizeExpenses, toBobCents } from './expense-math.js';
import { auditSnapshot, dateOnly, EXPENSE_SELECT, type ExpenseRow, expenseView } from './expense-view.js';

function invalid(field: string, message: string): AppError {
  return new AppError(HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR', message, { errors: { [field]: [message] } });
}

function schedule(billing: BillingCode, from: string | null | undefined, due: string | null | undefined) {
  const error = billingDatesError(billing, from, due);
  if (error) throw invalid(error.field, error.message);
  const dates = billingDates(billing, from, due);
  return { billing, serviceFrom: dates.serviceFrom ? dateOnly(dates.serviceFrom) : null, dueOn: dates.dueOn ? dateOnly(dates.dueOn) : null };
}

const isoOrNull = (value: Date | null) => (value ? value.toISOString().slice(0, 10) : null);

function amounts(input: Required<Pick<CreateExpenseDto, 'amount' | 'currency'>> & { exchangeRate?: string | null }) {
  const amountCents = toCents(input.amount);
  if (amountCents <= 0) throw invalid('amount', 'El monto debe ser mayor a 0.');
  if (input.currency === 'BOB') return { amount: fromCents(amountCents), exchangeRate: null, amountBob: fromCents(amountCents) };
  const scaled = input.exchangeRate ? rateToScaled(input.exchangeRate) : null;
  if (!scaled) throw invalid('exchangeRate', 'Indica cuántos Bs pagaste por cada USD.');
  return { amount: fromCents(amountCents), exchangeRate: input.exchangeRate!, amountBob: fromCents(toBobCents(amountCents, 'USD', scaled)) };
}

@Injectable()
export class AdminExpensesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async list(p: ResolvedPeriod, category?: ExpenseCategoryCode) {
    const [rows, revenue] = await Promise.all([
      this.prisma.platformExpense.findMany({ where: { spentOn: { gte: dateOnly(p.from), lte: dateOnly(p.to) } }, orderBy: [{ spentOn: 'desc' }, { createdAt: 'desc' }], select: EXPENSE_SELECT }),
      this.prisma.planChangeRequest.aggregate({ where: { status: 'APPROVED', reviewedAt: { gte: p.start, lt: p.end } }, _sum: { amountConfirmed: true }, _count: true }),
    ]);
    const summary = summarizeExpenses(
      numericCents(revenue._sum.amountConfirmed?.toFixed(2)),
      rows.map((r) => ({ category: r.category, bobCents: numericCents(r.amountBob.toFixed(2)) })),
    );
    return {
      summary: { ...summary, approvedPayments: revenue._count },
      items: rows.filter((r) => !category || r.category === category).map(expenseView),
    };
  }

  async create(dto: CreateExpenseDto, actorId: string, ip: string | null) {
    if (!isRealDate(dto.spentOn)) throw invalid('spentOn', 'Fecha no válida.');
    const money = amounts(dto);
    const service = schedule(dto.billing ?? 'ONE_TIME', dto.serviceFrom, dto.dueOn);
    return this.prisma.$transaction(async (tx) => {
      if (dto.renewsId) await this.closeRenewed(tx, dto.renewsId, actorId, ip);
      const row = await tx.platformExpense.create({
        data: { spentOn: dateOnly(dto.spentOn), ...service, concept: dto.concept, category: dto.category, provider: dto.provider ?? null, currency: dto.currency, note: dto.note ?? null, ...money, createdById: actorId },
        select: EXPENSE_SELECT,
      });
      await this.audit.record({ actorId, action: 'EXPENSE_CREATED', entityType: 'PlatformExpense', entityId: row.id, after: { ...auditSnapshot(row), renewsId: dto.renewsId ?? null }, ip }, tx);
      return expenseView(row);
    });
  }

  async update(id: string, dto: UpdateExpenseDto, actorId: string, ip: string | null) {
    if (dto.spentOn !== undefined && !isRealDate(dto.spentOn)) throw invalid('spentOn', 'Fecha no válida.');
    return this.prisma.$transaction(async (tx) => {
      const before = await this.find(tx, id);
      const currency = dto.currency ?? before.currency;
      const money = amounts({
        amount: dto.amount ?? before.amount.toFixed(2),
        currency,
        exchangeRate: dto.exchangeRate !== undefined ? dto.exchangeRate : before.exchangeRate?.toString(),
      });
      const service = schedule(
        dto.billing ?? before.billing,
        dto.serviceFrom !== undefined ? dto.serviceFrom : isoOrNull(before.serviceFrom),
        dto.dueOn !== undefined ? dto.dueOn : isoOrNull(before.dueOn),
      );
      const rescheduled = service.billing !== before.billing || isoOrNull(service.dueOn) !== isoOrNull(before.dueOn);
      const after = await tx.platformExpense.update({
        where: { id },
        data: {
          ...(dto.spentOn !== undefined && { spentOn: dateOnly(dto.spentOn) }),
          ...(dto.concept !== undefined && { concept: dto.concept }),
          ...(dto.category !== undefined && { category: dto.category }),
          ...(dto.provider !== undefined && { provider: dto.provider }),
          ...(dto.note !== undefined && { note: dto.note }),
          ...service,
          ...(rescheduled && { reminderClosedAt: null }),
          currency,
          ...money,
        },
        select: EXPENSE_SELECT,
      });
      await this.audit.record({ actorId, action: 'EXPENSE_UPDATED', entityType: 'PlatformExpense', entityId: id, before: auditSnapshot(before), after: auditSnapshot(after), ip }, tx);
      return expenseView(after);
    });
  }

  private async closeRenewed(tx: Prisma.TransactionClient, id: string, actorId: string, ip: string | null) {
    const previous = await this.find(tx, id);
    if (previous.billing === 'ONE_TIME') throw invalid('renewsId', 'Solo se renuevan gastos prepago o recurrentes.');
    if (previous.reminderClosedAt) throw invalid('renewsId', 'Ese pago ya se renovó.');
    const after = await tx.platformExpense.update({ where: { id }, data: { reminderClosedAt: new Date() }, select: EXPENSE_SELECT });
    await this.audit.record({ actorId, action: 'EXPENSE_RENEWED', entityType: 'PlatformExpense', entityId: id, before: auditSnapshot(previous), after: auditSnapshot(after), ip }, tx);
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
