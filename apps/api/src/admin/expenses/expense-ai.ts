import { fromCents, toCents } from '../../sales/sale-math.js';
import type { ExpenseCategoryCode } from './expense-categories.js';
import type { FieldError } from './expense-schedule.js';

export const AI_CREDIT_PROVIDERS = ['anthropic', 'teamsoclo'] as const;
export type AiCreditProvider = (typeof AI_CREDIT_PROVIDERS)[number];

export interface AiCredit {
  aiProvider: AiCreditProvider | null;
  creditUsd: string | null;
}

type Result = { ok: true; value: AiCredit } | { ok: false; error: FieldError };

export function aiCredit(category: ExpenseCategoryCode, aiProvider: string | null | undefined, creditUsd: string | null | undefined): Result {
  if (category !== 'AI') return { ok: true, value: { aiProvider: null, creditUsd: null } };
  if (!aiProvider || !(AI_CREDIT_PROVIDERS as readonly string[]).includes(aiProvider))
    return { ok: false, error: { field: 'aiProvider', message: 'Elige el proveedor de IA: Claude o TeamSocLo.' } };
  const cents = creditUsd ? toCents(creditUsd) : 0;
  if (cents <= 0) return { ok: false, error: { field: 'creditUsd', message: 'Indica cuántos dólares de crédito cargaste.' } };
  return { ok: true, value: { aiProvider: aiProvider as AiCreditProvider, creditUsd: fromCents(cents) } };
}

export const isOpenEndedCredit = (aiProvider: string | null) => aiProvider === 'anthropic';
