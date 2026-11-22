export type ExpenseCategory = "SERVER" | "AI" | "STORAGE" | "DOMAIN" | "EMAIL" | "PAYMENT_FEES" | "MARKETING" | "TAXES" | "OTHER";
export type ExpenseCurrency = "BOB" | "USD";
export type ExpenseBilling = "ONE_TIME" | "PREPAID" | "RECURRING";

export interface Expense {
  id: string;
  spentOn: string;
  billing: ExpenseBilling;
  serviceFrom: string | null;
  dueOn: string | null;
  reminderClosedAt: string | null;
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

export interface ExpenseReminder extends Expense {
  daysLeft: number;
}

export interface ExpenseReminders {
  today: string;
  windowDays: number;
  items: ExpenseReminder[];
}

export interface ExpensesPage {
  period: { key: string; label: string; from: string; to: string };
  summary: ExpenseSummary;
  items: Expense[];
}
