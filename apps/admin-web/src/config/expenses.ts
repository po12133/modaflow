import type { AiCreditProvider } from "@/types/consumption";
import type { ExpenseBilling, ExpenseCategory, ExpenseCurrency, ExpenseGroup } from "@/types/expenses";

interface CategoryConfig {
  label: string;
  group: ExpenseGroup;
  billings: ExpenseBilling[];
}

export const EXPENSE_CATEGORY_CONFIG: Record<ExpenseCategory, CategoryConfig> = {
  SERVER: { label: "Servidor", group: "PLATFORM", billings: ["PREPAID", "POSTPAID"] },
  AI: { label: "Inteligencia artificial", group: "PLATFORM", billings: ["PREPAID"] },
  STORAGE: { label: "Almacenamiento", group: "PLATFORM", billings: ["PREPAID", "POSTPAID"] },
  DOMAIN: { label: "Dominio", group: "PLATFORM", billings: ["PREPAID"] },
  EMAIL: { label: "Correo", group: "PLATFORM", billings: ["PREPAID", "POSTPAID"] },
  PAYMENT_FEES: { label: "Comisiones de pago", group: "PLATFORM", billings: ["ONE_TIME", "POSTPAID"] },
  UTILITIES: { label: "Servicios básicos (agua, luz, gas)", group: "OPERATION", billings: ["POSTPAID"] },
  INTERNET: { label: "Internet y telefonía", group: "OPERATION", billings: ["POSTPAID", "PREPAID"] },
  RENT: { label: "Alquiler", group: "OPERATION", billings: ["PREPAID", "POSTPAID"] },
  EQUIPMENT: { label: "Equipos (computadoras, monitores…)", group: "OPERATION", billings: ["ONE_TIME"] },
  DAILY: { label: "Gastos del día (insumos, transporte…)", group: "OPERATION", billings: ["ONE_TIME"] },
  MARKETING: { label: "Marketing y publicidad", group: "OPERATION", billings: ["ONE_TIME", "PREPAID"] },
  TAXES: { label: "Impuestos", group: "OPERATION", billings: ["POSTPAID", "ONE_TIME"] },
  OTHER: { label: "Otros", group: "OPERATION", billings: ["ONE_TIME", "PREPAID", "POSTPAID"] },
};

export const EXPENSE_CATEGORIES = Object.fromEntries(Object.entries(EXPENSE_CATEGORY_CONFIG).map(([k, v]) => [k, v.label])) as Record<ExpenseCategory, string>;

export const EXPENSE_GROUPS: Record<ExpenseGroup, string> = { PLATFORM: "Plataforma", OPERATION: "Operación" };

export const EXPENSE_CURRENCIES: Record<ExpenseCurrency, string> = { BOB: "Bs", USD: "USD" };

export const EXPENSE_BILLINGS: Record<ExpenseBilling, { label: string; hint: string }> = {
  ONE_TIME: { label: "Compra / gasto del día", hint: "Un pago suelto: una compra, un trabajo puntual. Sin fechas ni recordatorio." },
  PREPAID: { label: "Por adelantado", hint: "Pagas antes un periodo que vence. Te avisamos antes del vencimiento para renovarlo." },
  POSTPAID: { label: "Factura (después de usar)", hint: "Pagas después de usar el servicio. Puedes dejar la factura pendiente hasta pagarla." },
};

export const EXPENSE_REPEATS: [string, string][] = [
  ["1", "Cada mes"],
  ["3", "Cada 3 meses"],
  ["6", "Cada 6 meses"],
  ["12", "Cada año"],
];

export const repeatLabel = (months: number | null) => EXPENSE_REPEATS.find(([v]) => v === String(months ?? ""))?.[1] ?? `Cada ${months} meses`;

export const EXPENSE_REMIND_DAYS: [string, string][] = [
  ["1", "1 día antes"],
  ["3", "3 días antes"],
  ["7", "7 días antes"],
  ["15", "15 días antes"],
  ["30", "30 días antes"],
];

export const DEFAULT_REMIND_DAYS = 7;

export const RECEIPT_ACCEPT = "application/pdf,image/jpeg,image/png,image/webp";
export const RECEIPT_MAX_BYTES = 10 * 1024 * 1024;

export const AI_CREDIT_PROVIDERS: Record<AiCreditProvider, { label: string; hint: string }> = {
  anthropic: { label: "Claude (Anthropic)", hint: "Saldo prepago: no vence, dura hasta que se consume lo cargado." },
  teamsoclo: { label: "TeamSocLo", hint: "Paquete por tiempo limitado: el crédito que no uses hasta el vencimiento se pierde." },
};
