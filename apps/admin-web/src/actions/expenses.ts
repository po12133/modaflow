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
    serviceFrom: optionalDate,
    serviceTo: optionalDate,
    concept: z.string().trim().min(2, { error: "Describe el gasto (mínimo 2 caracteres)." }).max(120),
    category: z.enum(["SERVER", "AI", "STORAGE", "DOMAIN", "EMAIL", "PAYMENT_FEES", "MARKETING", "TAXES", "OTHER"], { error: "Elige una categoría." }),
    provider: optional(80),
    amount: z.string().trim().regex(/^\d{1,9}([.,]\d{1,2})?$/, { error: "Ingresa un monto válido, por ejemplo 100 o 99.50." }),
    currency: z.enum(["BOB", "USD"]),
    exchangeRate: optional(10),
    note: optional(500),
  })
  .refine((v) => v.currency === "BOB" || Boolean(v.exchangeRate), { error: "Indica cuántos Bs pagaste por cada USD.", path: ["exchangeRate"] })
  .refine((v) => Boolean(v.serviceFrom) === Boolean(v.serviceTo), { error: "Indica las dos fechas del servicio, o ninguna.", path: ["serviceTo"] })
  .refine((v) => !v.serviceFrom || !v.serviceTo || v.serviceTo >= v.serviceFrom, { error: "La fecha de fin del servicio no puede ser anterior al inicio.", path: ["serviceTo"] })
  .transform((v) => ({ ...v, exchangeRate: v.currency === "USD" ? v.exchangeRate : null }));

function read(form: FormData) {
  return Object.fromEntries(["spentOn", "serviceFrom", "serviceTo", "concept", "category", "provider", "amount", "currency", "exchangeRate", "note"].map((k) => [k, text(form, k)]));
}

export async function createExpenseAction(form: FormData): Promise<ActionResult<Expense>> {
  const v = check(expenseSchema, read(form));
  return v.ok ? mutate<Expense>("/admin/expenses", "POST", v.data) : v;
}

export async function updateExpenseAction(id: string, form: FormData): Promise<ActionResult<Expense>> {
  const target = check(uuid, id);
  if (!target.ok) return target;
  const v = check(expenseSchema, read(form));
  return v.ok ? mutate<Expense>(`/admin/expenses/${target.data}`, "PATCH", v.data) : v;
}

export async function deleteExpenseAction(id: string): Promise<ActionResult<null>> {
  const target = check(uuid, id);
  return target.ok ? mutate(`/admin/expenses/${target.data}`, "DELETE") : target;
}
