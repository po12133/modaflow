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
  ONE_TIME: { label: "Pago único", hint: "Un pago suelto, por ejemplo un trabajo de diseño. Sin fechas ni recordatorio." },
  PREPAID: { label: "Prepago", hint: "Pagas por adelantado un periodo. Te avisamos antes de que venza para renovarlo." },
  POSTPAID: { label: "Postpago", hint: "Pagas después de usar el servicio. Puedes dejar la factura pendiente con un monto aproximado." },
};

export const EXPENSE_REPEATS: [string, string][] = [
  ["", "No se repite"],
  ["1", "Cada mes"],
  ["3", "Cada 3 meses"],
  ["6", "Cada 6 meses"],
  ["12", "Cada año"],
];

export const repeatLabel = (months: number | null) => EXPENSE_REPEATS.find(([v]) => v === String(months ?? ""))?.[1] ?? `Cada ${months} meses`;

export const RECEIPT_ACCEPT = "application/pdf,image/jpeg,image/png,image/webp";
export const RECEIPT_MAX_BYTES = 10 * 1024 * 1024;
