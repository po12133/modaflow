import type { Prisma } from '../../generated/prisma/client.js';

export const EXPENSE_SELECT = {
  id: true,
  spentOn: true,
  billing: true,
  serviceFrom: true,
  dueOn: true,
  reminderClosedAt: true,
  concept: true,
  category: true,
  provider: true,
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
const isoDate = (value: Date) => value.toISOString().slice(0, 10);

export function expenseView({ receiptKey, createdBy, ...r }: ExpenseRow) {
  return {
    ...r,
    spentOn: isoDate(r.spentOn),
    serviceFrom: r.serviceFrom ? isoDate(r.serviceFrom) : null,
    dueOn: r.dueOn ? isoDate(r.dueOn) : null,
    amount: r.amount.toFixed(2),
    exchangeRate: r.exchangeRate?.toString() ?? null,
    amountBob: r.amountBob.toFixed(2),
    hasReceipt: Boolean(receiptKey),
    createdBy: createdBy.name,
  };
}

export function auditSnapshot(r: ExpenseRow) {
  const v = expenseView(r);
  return { spentOn: v.spentOn, billing: v.billing, serviceFrom: v.serviceFrom, dueOn: v.dueOn, reminderClosedAt: v.reminderClosedAt, concept: v.concept, category: v.category, provider: v.provider, amount: v.amount, currency: v.currency, exchangeRate: v.exchangeRate, amountBob: v.amountBob, note: v.note };
}
