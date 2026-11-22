import { fromCents } from '../../sales/sale-math.js';

const RATE = /^\d{1,4}(\.\d{1,4})?$/;
const RATE_SCALE = 10_000;

export function rateToScaled(rate: string): number | null {
  const value = rate.trim().replace(',', '.');
  if (!RATE.test(value)) return null;
  const [int, dec = ''] = value.split('.');
  const scaled = Number(int) * RATE_SCALE + Number(dec.padEnd(4, '0'));
  return scaled > 0 ? scaled : null;
}

export function toBobCents(amountCents: number, currency: 'BOB' | 'USD', scaledRate: number | null): number {
  if (currency === 'BOB') return amountCents;
  if (!scaledRate) throw new Error('USD expenses need an exchange rate');
  return Math.round((amountCents * scaledRate) / RATE_SCALE);
}

export const isRealDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && new Date(`${value}T00:00:00.000Z`).toISOString().slice(0, 10) === value;

export type BillingCode = 'ONE_TIME' | 'PREPAID' | 'RECURRING';
type DateInput = string | null | undefined;

export function billingDatesError(billing: BillingCode, serviceFrom: DateInput, dueOn: DateInput): { field: string; message: string } | null {
  if (billing === 'ONE_TIME') return null;
  if (!dueOn) return { field: 'dueOn', message: billing === 'PREPAID' ? 'Indica hasta qué fecha cubre el pago.' : 'Indica la fecha del próximo pago.' };
  if (!isRealDate(dueOn)) return { field: 'dueOn', message: 'Fecha de vencimiento no válida.' };
  if (billing === 'RECURRING') return null;
  if (!serviceFrom) return { field: 'serviceFrom', message: 'Indica desde qué fecha cubre el pago.' };
  if (!isRealDate(serviceFrom)) return { field: 'serviceFrom', message: 'Fecha de inicio no válida.' };
  return dueOn < serviceFrom ? { field: 'dueOn', message: 'La fecha de fin no puede ser anterior al inicio.' } : null;
}

export function billingDates(billing: BillingCode, serviceFrom: DateInput, dueOn: DateInput) {
  return { serviceFrom: billing === 'PREPAID' ? (serviceFrom ?? null) : null, dueOn: billing === 'ONE_TIME' ? null : (dueOn ?? null) };
}

export function daysUntil(dueOn: string, today: string): number {
  return Math.round((Date.parse(`${dueOn}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86_400_000);
}

export interface ExpenseSummaryRow {
  category: string;
  bobCents: number;
}

export function summarizeExpenses(revenueCents: number, rows: ExpenseSummaryRow[]) {
  const byCategory = new Map<string, { cents: number; count: number }>();
  for (const r of rows) {
    const current = byCategory.get(r.category) ?? { cents: 0, count: 0 };
    byCategory.set(r.category, { cents: current.cents + r.bobCents, count: current.count + 1 });
  }
  const expensesCents = rows.reduce((sum, r) => sum + r.bobCents, 0);
  const profitCents = revenueCents - expensesCents;
  return {
    revenue: fromCents(revenueCents),
    expenses: fromCents(expensesCents),
    profit: fromCents(profitCents),
    marginPercent: revenueCents > 0 ? Math.round((profitCents / revenueCents) * 1000) / 10 : null,
    byCategory: [...byCategory.entries()]
      .map(([category, v]) => ({ category, amount: fromCents(v.cents), count: v.count, sharePercent: expensesCents > 0 ? Math.round((v.cents / expensesCents) * 1000) / 10 : 0 }))
      .sort((a, b) => Number(b.amount) - Number(a.amount)),
  };
}
