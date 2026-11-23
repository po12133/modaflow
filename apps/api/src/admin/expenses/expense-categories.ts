import type { BillingCode, FieldError } from './expense-schedule.js';

export type ExpenseGroup = 'PLATFORM' | 'OPERATION';

interface CategoryRule {
  group: ExpenseGroup;
  billings: readonly BillingCode[];
}

const PERIODIC = ['PREPAID', 'POSTPAID'] as const;

export const EXPENSE_CATEGORY_RULES = {
  SERVER: { group: 'PLATFORM', billings: PERIODIC },
  AI: { group: 'PLATFORM', billings: ['PREPAID'] },
  STORAGE: { group: 'PLATFORM', billings: PERIODIC },
  DOMAIN: { group: 'PLATFORM', billings: ['PREPAID'] },
  EMAIL: { group: 'PLATFORM', billings: PERIODIC },
  PAYMENT_FEES: { group: 'PLATFORM', billings: ['ONE_TIME', 'POSTPAID'] },
  UTILITIES: { group: 'OPERATION', billings: ['POSTPAID'] },
  INTERNET: { group: 'OPERATION', billings: ['POSTPAID', 'PREPAID'] },
  RENT: { group: 'OPERATION', billings: ['PREPAID', 'POSTPAID'] },
  EQUIPMENT: { group: 'OPERATION', billings: ['ONE_TIME'] },
  DAILY: { group: 'OPERATION', billings: ['ONE_TIME'] },
  MARKETING: { group: 'OPERATION', billings: ['ONE_TIME', 'PREPAID'] },
  TAXES: { group: 'OPERATION', billings: ['POSTPAID', 'ONE_TIME'] },
  OTHER: { group: 'OPERATION', billings: ['ONE_TIME', 'PREPAID', 'POSTPAID'] },
} as const satisfies Record<string, CategoryRule>;

export type ExpenseCategoryCode = keyof typeof EXPENSE_CATEGORY_RULES;
export const EXPENSE_CATEGORIES = Object.keys(EXPENSE_CATEGORY_RULES) as ExpenseCategoryCode[];

export const defaultBilling = (category: ExpenseCategoryCode): BillingCode => EXPENSE_CATEGORY_RULES[category].billings[0];

export function categoryBillingError(category: ExpenseCategoryCode, billing: BillingCode): FieldError | null {
  const allowed: readonly BillingCode[] = EXPENSE_CATEGORY_RULES[category].billings;
  return allowed.includes(billing) ? null : { field: 'billing', message: 'Ese tipo de pago no corresponde a la categoría elegida.' };
}

export const categoryGroup = (category: string): ExpenseGroup => EXPENSE_CATEGORY_RULES[category as ExpenseCategoryCode]?.group ?? 'OPERATION';
