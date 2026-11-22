import type { ExpenseCategory, ExpenseCurrency } from "@/types/expenses";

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

export const RECEIPT_ACCEPT = "application/pdf,image/jpeg,image/png,image/webp";
export const RECEIPT_MAX_BYTES = 10 * 1024 * 1024;
