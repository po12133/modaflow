export type ExpenseCategory = "SERVER" | "AI" | "STORAGE" | "DOMAIN" | "EMAIL" | "PAYMENT_FEES" | "MARKETING" | "TAXES" | "OTHER";
export type ExpenseCurrency = "BOB" | "USD";

export interface Expense {
  id: string;
  spentOn: string;
  serviceFrom: string | null;
  serviceTo: string | null;
  concept: string;
  category: ExpenseCategory;
  provider: string | null;
  amount: string;
  currency: ExpenseCurrency;
  exchangeRate: string | null;
  amountBob: string;
  note: string | null;
  hasReceipt: boolean;
  receiptType: string | null;
  createdAt: string;
  createdBy: string;
}

export interface ExpenseSummary {
  revenue: string;
  expenses: string;
  profit: string;
  marginPercent: number | null;
  approvedPayments: number;
  byCategory: { category: ExpenseCategory; amount: string; count: number; sharePercent: number }[];
}

export interface ExpensesPage {
  period: { key: string; label: string; from: string; to: string };
  summary: ExpenseSummary;
  items: Expense[];
}
