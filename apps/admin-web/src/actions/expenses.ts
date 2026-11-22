"use server";

import { z } from "zod";
import type { ActionResult } from "@modaflow/ui/types/actions";
import { check, mutate, text, uuid } from "@/lib/actions";
import type { Expense } from "@/types/expenses";

const optional = (max: number) => z.string().trim().max(max).transform((v) => (v === "" ? null : v));
const optionalDate = z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { error: "Fecha no válida." })]).transform((v) => v || null);

const expenseSchema = z
  .object({
    spentOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { error: "Indica la fecha del gasto." }),
    billing: z.enum(["ONE_TIME", "PREPAID", "RECURRING"], { error: "Elige el tipo de pago." }),
    serviceFrom: optionalDate,
    dueOn: optionalDate,
    concept: z.string().trim().min(2, { error: "Describe el gasto (mínimo 2 caracteres)." }).max(120),
    category: z.enum(["SERVER", "AI", "STORAGE", "DOMAIN", "EMAIL", "PAYMENT_FEES", "MARKETING", "TAXES", "OTHER"], { error: "Elige una categoría." }),
    provider: optional(80),
    amount: z.string().trim().regex(/^\d{1,9}([.,]\d{1,2})?$/, { error: "Ingresa un monto válido, por ejemplo 100 o 99.50." }),
    currency: z.enum(["BOB", "USD"]),
    exchangeRate: optional(10),
    note: optional(500),
  })
  .refine((v) => v.currency === "BOB" || Boolean(v.exchangeRate), { error: "Indica cuántos Bs pagaste por cada USD.", path: ["exchangeRate"] })
  .refine((v) => v.billing !== "PREPAID" || Boolean(v.serviceFrom), { error: "Indica desde qué fecha cubre el pago.", path: ["serviceFrom"] })
  .refine((v) => v.billing === "ONE_TIME" || Boolean(v.dueOn), { error: "Indica la fecha de vencimiento.", path: ["dueOn"] })
  .refine((v) => v.billing !== "PREPAID" || !v.serviceFrom || !v.dueOn || v.dueOn >= v.serviceFrom, { error: "La fecha de fin no puede ser anterior al inicio.", path: ["dueOn"] })
  .transform((v) => ({
    ...v,
    exchangeRate: v.currency === "USD" ? v.exchangeRate : null,
    serviceFrom: v.billing === "PREPAID" ? v.serviceFrom : null,
    dueOn: v.billing === "ONE_TIME" ? null : v.dueOn,
  }));

function read(form: FormData) {
  return Object.fromEntries(["spentOn", "billing", "serviceFrom", "dueOn", "concept", "category", "provider", "amount", "currency", "exchangeRate", "note"].map((k) => [k, text(form, k)]));
}

export async function createExpenseAction(form: FormData): Promise<ActionResult<Expense>> {
  const v = check(expenseSchema, read(form));
  if (!v.ok) return v;
  const renewsId = text(form, "renewsId");
  if (!renewsId) return mutate<Expense>("/admin/expenses", "POST", v.data);
  const target = check(uuid, renewsId);
  return target.ok ? mutate<Expense>("/admin/expenses", "POST", { ...v.data, renewsId: target.data }) : target;
}

export async function updateExpenseAction(id: string, form: FormData): Promise<ActionResult<Expense>> {
  const target = check(uuid, id);
  if (!target.ok) return target;
  const v = check(expenseSchema, read(form));
  return v.ok ? mutate<Expense>(`/admin/expenses/${target.data}`, "PATCH", v.data) : v;
}

export async function closeExpenseReminderAction(id: string): Promise<ActionResult<Expense>> {
  const target = check(uuid, id);
  return target.ok ? mutate<Expense>(`/admin/expenses/${target.data}/reminder/close`, "POST") : target;
}

export async function deleteExpenseAction(id: string): Promise<ActionResult<null>> {
  const target = check(uuid, id);
  return target.ok ? mutate(`/admin/expenses/${target.data}`, "DELETE") : target;
}
