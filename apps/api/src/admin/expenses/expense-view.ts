import { HttpStatus } from '@nestjs/common';
import { AppError } from '../../common/app-error.js';
import type { Prisma } from '../../generated/prisma/client.js';
import type { FieldError, Schedule } from './expense-schedule.js';

export const EXPENSE_SELECT = {
  id: true,
  status: true,
  spentOn: true,
  billing: true,
  repeatMonths: true,
  remindDays: true,
  serviceFrom: true,
  serviceTo: true,
  dueOn: true,
  reminderClosedAt: true,
  concept: true,
  category: true,
  provider: true,
  estimatedAmount: true,
  aiProvider: true,
  creditUsd: true,
  amount: true,
  currency: true,
  exchangeRate: true,
  amountBob: true,
  note: true,
  receiptKey: true,
  receiptType: true,
  createdAt: true,
  createdBy: { select: { name: true } },
} as const satisfies Prisma.PlatformExpenseSelect;

export type ExpenseRow = Prisma.PlatformExpenseGetPayload<{ select: typeof EXPENSE_SELECT }>;

export const dateOnly = (value: string) => new Date(`${value}T00:00:00.000Z`);
export const isoDate = (value: Date | null) => (value ? value.toISOString().slice(0, 10) : null);
const money = (value: Prisma.Decimal | null) => value?.toFixed(2) ?? null;

export function invalid({ field, message }: FieldError): AppError {
  return new AppError(HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR', message, { errors: { [field]: [message] } });
}

export function scheduleData(s: Schedule) {
  const d = (v: string | null) => (v ? dateOnly(v) : null);
  return {
    status: s.status,
    billing: s.billing,
    repeatMonths: s.repeatMonths,
    remindDays: s.remindDays,
    spentOn: d(s.spentOn),
    serviceFrom: d(s.serviceFrom),
    serviceTo: d(s.serviceTo),
    dueOn: d(s.dueOn),
  };
}

export function rowSchedule(r: ExpenseRow): Schedule {
  return {
    status: r.status,
    billing: r.billing,
    repeatMonths: r.repeatMonths,
    remindDays: r.remindDays,
    spentOn: isoDate(r.spentOn),
    serviceFrom: isoDate(r.serviceFrom),
    serviceTo: isoDate(r.serviceTo),
    dueOn: isoDate(r.dueOn),
  };
}

export function expenseView({ receiptKey, createdBy, ...r }: ExpenseRow) {
  return {
    ...r,
    ...rowSchedule({ ...r, receiptKey, createdBy }),
    estimatedAmount: money(r.estimatedAmount),
    creditUsd: money(r.creditUsd),
    amount: money(r.amount),
    exchangeRate: r.exchangeRate?.toString() ?? null,
    amountBob: money(r.amountBob),
    hasReceipt: Boolean(receiptKey),
    createdBy: createdBy.name,
  };
}

export function auditSnapshot(r: ExpenseRow) {
  const { id: _id, createdAt: _createdAt, createdBy: _createdBy, hasReceipt: _hasReceipt, receiptType: _receiptType, ...v } = expenseView(r);
  return v;
}
