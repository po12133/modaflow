"use server";

import { z } from "zod";
import type { ActionResult } from "@modaflow/ui/types/actions";
import { check, mutate, text, uuid } from "@/lib/actions";
import { buildCodeBody } from "@/lib/code-form";
import { dateField, discountTerms } from "@/lib/discount-form";

type Result = ActionResult<null>;
const done = (res: ActionResult<unknown>): Result => (res.ok ? { ok: true, data: null } : res);

const promotionTerms = z.object({
  label: z.string().trim().min(3, { error: "Ponle un nombre (mínimo 3 caracteres)." }).max(80),
  startsOn: dateField,
  endsOn: dateField,
});

const promotionFields = (form: FormData) => ({ label: text(form, "label"), startsOn: text(form, "startsOn"), endsOn: text(form, "endsOn") });

export async function updatePromotionAction(id: string, form: FormData): Promise<Result> {
  if (!uuid.safeParse(id).success) return { ok: false, message: "Promoción no válida." };
  const terms = discountTerms(form);
  if (!terms.ok) return terms;
  const v = check(promotionTerms, promotionFields(form));
  if (!v.ok) return v;
  return done(await mutate(`/admin/promotions/${id}`, "PUT", { ...v.data, kind: terms.kind, value: terms.value }));
}

export async function createPromotionAction(form: FormData): Promise<Result> {
  const terms = discountTerms(form);
  if (!terms.ok) return terms;
  const v = check(promotionTerms.extend({ planIds: z.array(uuid).min(1, { error: "Elige al menos un plan." }) }), {
    planIds: form.getAll("planIds").map(String),
    ...promotionFields(form),
  });
  if (!v.ok) return v;
  return done(await mutate("/admin/promotions", "POST", { ...v.data, kind: terms.kind, value: terms.value }));
}

export async function cancelPlanDiscountAction(id: string): Promise<Result> {
  return uuid.safeParse(id).success ? done(await mutate(`/admin/promotions/${id}/cancel`, "POST", {})) : { ok: false, message: "Promoción no válida." };
}

export async function createDiscountCodeAction(form: FormData): Promise<Result> {
  const built = buildCodeBody(form);
  if (!built.ok) return built;
  return done(await mutate("/admin/discount-codes", "POST", built.body));
}

export async function updateDiscountCodeAction(id: string, form: FormData): Promise<Result> {
  if (!uuid.safeParse(id).success) return { ok: false, message: "Código no válido." };
  const built = buildCodeBody(form);
  if (!built.ok) return built;
  const body = { ...built.body };
  delete body.code;
  return done(await mutate(`/admin/discount-codes/${id}`, "PUT", body));
}

export async function deleteDiscountCodeAction(id: string): Promise<Result> {
  return uuid.safeParse(id).success ? done(await mutate(`/admin/discount-codes/${id}`, "DELETE")) : { ok: false, message: "Código no válido." };
}

export async function deletePromotionAction(id: string): Promise<Result> {
  return uuid.safeParse(id).success ? done(await mutate(`/admin/promotions/${id}`, "DELETE")) : { ok: false, message: "Promoción no válida." };
}

export async function setCodeActiveAction(id: string, isActive: boolean): Promise<Result> {
  return uuid.safeParse(id).success ? done(await mutate(`/admin/discount-codes/${id}`, "PATCH", { isActive })) : { ok: false, message: "Código no válido." };
}
