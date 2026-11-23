import { fromCents, toCents } from '../../sales/sale-math.js';
import { rateToScaled, toBobCents } from './expense-math.js';
import type { FieldError, StatusCode } from './expense-schedule.js';

export interface MoneyInput {
  amount: string;
  currency: 'BOB' | 'USD';
  exchangeRate?: string | null;
}

export interface MoneyValues {
  estimatedAmount: string | null;
  amount: string | null;
  exchangeRate: string | null;
  amountBob: string | null;
}

type Result = { ok: true; value: MoneyValues } | { ok: false; error: FieldError };

export function expenseMoney(status: StatusCode, input: MoneyInput, estimatedAmount: string | null = null): Result {
  const cents = toCents(input.amount);
  if (cents <= 0) return { ok: false, error: { field: 'amount', message: 'El monto debe ser mayor a 0.' } };
  const amount = fromCents(cents);
  if (status === 'PENDING') return { ok: true, value: { estimatedAmount: amount, amount: null, exchangeRate: null, amountBob: null } };
  if (input.currency === 'BOB') return { ok: true, value: { estimatedAmount, amount, exchangeRate: null, amountBob: amount } };
  const scaled = input.exchangeRate ? rateToScaled(input.exchangeRate) : null;
  if (!scaled) return { ok: false, error: { field: 'exchangeRate', message: 'Indica cuántos Bs pagaste por cada USD.' } };
  return { ok: true, value: { estimatedAmount, amount, exchangeRate: input.exchangeRate!, amountBob: fromCents(toBobCents(cents, 'USD', scaled)) } };
}
