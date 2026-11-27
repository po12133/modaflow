"use server";

import { z } from "zod";
import type { ActionResult } from "@modaflow/ui/types/actions";
import { check, mutate, text, uuid } from "@/lib/actions";
import { EXPENSE_CATEGORY_CONFIG } from "@/config/expenses";
import type { Expense, ExpenseCategory } from "@/types/expenses";

const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v));
const optionalDate = z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { error: "Fecha no válida." })]).transform((v) => v || null);

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const date = (error: string) => z.string().regex(DATE, { error });
const money = z
  .string()
  .trim()
  .regex(/^\d{1,9}([.,]\d{1,2})?$/, { error: "Ingresa un monto válido, por ejemplo 100 o 99.50." });

const expenseSchema = z
  .object({
    status: z.enum(["PAID", "PENDING"]),
    spentOn: optionalDate,
    billing: z.enum(["ONE_TIME", "PREPAID", "POSTPAID"], { error: "Elige el tipo de pago." }),
    recurring: z.string(),
    repeatMonths: z.union([z.literal(""), z.enum(["1", "3", "6", "12"])]).transform((v) => (v ? Number(v) : null)),
    remind: z.string(),
    remindDays: z.union([z.literal(""), z.enum(["1", "3", "7", "15", "30"])]).transform((v) => (v ? Number(v) : null)),
    serviceFrom: optionalDate,
    serviceTo: optionalDate,
    dueOn: optionalDate,
    concept: z.string().trim().min(2, { error: "Describe el gasto (mínimo 2 caracteres)." }).max(120),
    category: z.enum(Object.keys(EXPENSE_CATEGORY_CONFIG) as [ExpenseCategory, ...ExpenseCategory[]], { error: "Elige una categoría." }),
    provider: optional(80),
    amount: money,
    currency: z.enum(["BOB", "USD"]),
    exchangeRate: optional(10),
    note: optional(500),
    aiProvider: z.union([z.literal(""), z.enum(["anthropic", "teamsoclo"])]).transform((v) => v || null),
    creditUsd: z.union([z.literal(""), money]).transform((v) => v || null),
  })
  .refine((v) => v.category !== "AI" || Boolean(v.aiProvider), { error: "Elige el proveedor de IA: Claude o TeamSocLo.", path: ["aiProvider"] })
  .refine((v) => v.category !== "AI" || Boolean(v.creditUsd), { error: "Indica cuántos dólares de crédito cargaste.", path: ["creditUsd"] })
  .refine((v) => v.status === "PENDING" || Boolean(v.spentOn), { error: "Indica la fecha de pago.", path: ["spentOn"] })
  .refine((v) => v.status === "PENDING" || v.currency === "BOB" || Boolean(v.exchangeRate), {
    error: "Indica cuántos Bs pagaste por cada USD.",
    path: ["exchangeRate"],
  })
  .refine((v) => v.billing === "ONE_TIME" || (v.category === "AI" && v.aiProvider === "anthropic") || Boolean(v.serviceFrom && v.serviceTo), {
    error: "Indica el periodo (desde y hasta).",
    path: ["serviceTo"],
  })
  .refine((v) => v.billing === "ONE_TIME" || !v.serviceFrom || !v.serviceTo || v.serviceTo >= v.serviceFrom, {
    error: "La fecha de fin no puede ser anterior al inicio.",
    path: ["serviceTo"],
  })
  .refine((v) => EXPENSE_CATEGORY_CONFIG[v.category].billings.includes(v.billing), {
    error: "Ese tipo de pago no corresponde a la categoría elegida.",
    path: ["billing"],
  })
  .transform(({ recurring, remind, ...v }) => {
    const ai = v.category === "AI";
    const dated = v.billing !== "ONE_TIME" && !(ai && v.aiProvider === "anthropic");
    return {
      ...v,
      aiProvider: ai ? v.aiProvider : null,
      creditUsd: ai ? v.creditUsd : null,
      spentOn: v.status === "PAID" ? v.spentOn : null,
      exchangeRate: v.status === "PAID" && v.currency === "USD" ? v.exchangeRate : null,
      repeatMonths: dated && recurring === "on" ? v.repeatMonths : null,
      remindDays: dated && remind === "on" ? v.remindDays : null,
      serviceFrom: dated ? v.serviceFrom : null,
      serviceTo: dated ? v.serviceTo : null,
      dueOn: v.billing === "POSTPAID" ? v.serviceTo : null,
    };
  });

const paySchema = z
  .object({ spentOn: date("Indica la fecha de pago."), amount: money, currency: z.enum(["BOB", "USD"]), exchangeRate: optional(10), note: optional(500) })
  .refine((v) => v.currency === "BOB" || Boolean(v.exchangeRate), { error: "Indica cuántos Bs pagaste por cada USD.", path: ["exchangeRate"] })
  .transform((v) => ({ ...v, exchangeRate: v.currency === "USD" ? v.exchangeRate : null }));

const FIELDS = [
  "status",
  "spentOn",
  "billing",
  "recurring",
  "repeatMonths",
  "remind",
  "remindDays",
  "serviceFrom",
  "serviceTo",
  "dueOn",
  "concept",
  "category",
  "provider",
  "amount",
  "currency",
  "exchangeRate",
  "note",
  "aiProvider",
  "creditUsd",
];

function read(form: FormData, keys = FIELDS) {
  return Object.fromEntries(keys.map((k) => [k, text(form, k)]));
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
  if (!v.ok) return v;
  return mutate<Expense>(`/admin/expenses/${target.data}`, "PATCH", { ...v.data, status: undefined });
}

export async function closeExpenseReminderAction(id: string): Promise<ActionResult<Expense>> {
  const target = check(uuid, id);
  return target.ok ? mutate<Expense>(`/admin/expenses/${target.data}/reminder/close`, "POST") : target;
}

export async function deleteExpenseAction(id: string): Promise<ActionResult<null>> {
  const target = check(uuid, id);
  return target.ok ? mutate(`/admin/expenses/${target.data}`, "DELETE") : target;
}

export async function payExpenseAction(id: string, form: FormData): Promise<ActionResult<{ expense: Expense; next: Expense | null }>> {
  const target = check(uuid, id);
  if (!target.ok) return target;
  const v = check(paySchema, read(form, ["spentOn", "amount", "currency", "exchangeRate", "note"]));
  return v.ok ? mutate(`/admin/expenses/${target.data}/pay`, "POST", v.data) : v;
}
