import type { ExpenseBilling, ExpenseCategory, ExpenseCurrency } from "@/types/expenses";

export const EXPENSE_CATEGORIES: Record<ExpenseCategory, string> = {
  SERVER: "Servidor",
  AI: "Inteligencia artificial",
  STORAGE: "Almacenamiento",
  DOMAIN: "Dominio",
  EMAIL: "Correo",
  PAYMENT_FEES: "Comisiones de pago",
  MARKETING: "Marketing",
  TAXES: "Impuestos",
  OTHER: "Otros",
};

export const EXPENSE_CURRENCIES: Record<ExpenseCurrency, string> = { BOB: "Bs", USD: "USD" };

export const EXPENSE_BILLINGS: Record<ExpenseBilling, { label: string; hint: string }> = {
  ONE_TIME: { label: "Pago único", hint: "No se repite: sin recordatorio." },
  PREPAID: { label: "Prepago", hint: "Cubre un periodo. Te avisamos antes de que termine." },
  RECURRING: { label: "Recurrente", hint: "Se paga cada cierto tiempo. Te avisamos antes del próximo pago." },
};

export const RECEIPT_ACCEPT = "application/pdf,image/jpeg,image/png,image/webp";
export const RECEIPT_MAX_BYTES = 10 * 1024 * 1024;
