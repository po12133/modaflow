import type { AiCreditStatus, AiCreditProvider } from "@/types/consumption";

export type ExpenseCategory =
  | "SERVER"
  | "AI"
  | "STORAGE"
  | "DOMAIN"
  | "EMAIL"
  | "PAYMENT_FEES"
  | "UTILITIES"
  | "INTERNET"
  | "RENT"
  | "EQUIPMENT"
  | "DAILY"
  | "MARKETING"
  | "TAXES"
  | "OTHER";
export type ExpenseGroup = "PLATFORM" | "OPERATION";
export type ExpenseCurrency = "BOB" | "USD";
export type ExpenseBilling = "ONE_TIME" | "PREPAID" | "POSTPAID";
export type ExpenseStatus = "PAID" | "PENDING";

export interface Expense {
  id: string;
  status: ExpenseStatus;
  spentOn: string | null;
  billing: ExpenseBilling;
  repeatMonths: number | null;
  remindDays: number | null;
  serviceFrom: string | null;
  serviceTo: string | null;
  dueOn: string | null;
  reminderClosedAt: string | null;
  concept: string;
  category: ExpenseCategory;
  provider: string | null;
  estimatedAmount: string | null;
  aiProvider: AiCreditProvider | null;
  creditUsd: string | null;
  amount: string | null;
  currency: ExpenseCurrency;
  exchangeRate: string | null;
  amountBob: string | null;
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
  byGroup: { group: ExpenseGroup; amount: string; sharePercent: number }[];
  byCategory: { category: ExpenseCategory; group: ExpenseGroup; amount: string; count: number; sharePercent: number }[];
}

export interface ExpenseReminder extends Expense {
  daysLeft: number;
  notify: boolean;
}

export interface ExpenseReminders {
  today: string;
  windowDays: number;
  renewals: ExpenseReminder[];
  bills: ExpenseReminder[];
}

export interface QrReminder {
  scope: "PLAN" | "GENERAL" | "DISCOUNTS" | "PLAN_CHANGE";
  planCode: string | null;
  versionCode: string | null;
  name: string;
  expiresOn: string | null;
  daysLeft: number | null;
}

export interface PanelReminders {
  windowDays: number;
  qrs: QrReminder[];
  expenses: ExpenseReminders | null;
  aiCredits: AiCreditStatus[];
}

export interface ExpensesPage {
  period: { key: string; label: string; from: string; to: string };
  summary: ExpenseSummary;
  items: Expense[];
}
