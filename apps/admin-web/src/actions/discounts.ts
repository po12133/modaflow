"use server";

import { z } from "zod";
import type { ActionResult } from "@modaflow/ui/types/actions";
import { check, mutate, text, uuid } from "@/lib/actions";
import { buildCodeBody } from "@/lib/code-form";
import { dateField, discountTerms } from "@/lib/discount-form";

type Result = ActionResult<null>;
const done = (res: ActionResult<unknown>): Result => (res.ok ? { ok: true, data: null } : res);

export async function createPromotionAction(form: FormData): Promise<Result> {
  const terms = discountTerms(form);
  if (!terms.ok) return terms;
  const v = check(
    z.object({
      planIds: z.array(uuid).min(1, { error: "Elige al menos un plan." }),
      label: z.string().trim().min(3, { error: "Ponle un nombre (mínimo 3 caracteres)." }).max(80),
      startsOn: dateField,
      endsOn: dateField,
    }),
    { planIds: form.getAll("planIds").map(String), label: text(form, "label"), startsOn: text(form, "startsOn"), endsOn: text(form, "endsOn") },
  );
  if (!v.ok) return v;
  return done(await mutate("/admin/promotions", "POST", { ...v.data, kind: terms.kind, value: terms.value }));
}

export async function cancelPlanDiscountAction(id: string): Promise<Result> {
  return uuid.safeParse(id).success ? done(await mutate(`/admin/plan-discounts/${id}/cancel`, "POST", {})) : { ok: false, message: "Promoción no válida." };
}

export async function createDiscountCodeAction(form: FormData): Promise<Result> {
  const built = buildCodeBody(form);
  if (!built.ok) return built;
  return done(await mutate("/admin/discount-codes", "POST", built.body));
}

export async function setCodeActiveAction(id: string, isActive: boolean): Promise<Result> {
  return uuid.safeParse(id).success ? done(await mutate(`/admin/discount-codes/${id}`, "PATCH", { isActive })) : { ok: false, message: "Código no válido." };
}
