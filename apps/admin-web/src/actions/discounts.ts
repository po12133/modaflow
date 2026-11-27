"use server";

import { z } from "zod";
import type { ActionResult } from "@modaflow/ui/types/actions";
import { check, mutate, text, uuid } from "@/lib/actions";
import { dateField, discountTerms, optionalCount, optionalDate } from "@/lib/discount-form";

type Result = ActionResult<null>;
const done = (res: ActionResult<unknown>): Result => (res.ok ? { ok: true, data: null } : res);

export async function createPlanDiscountAction(planId: string, versionId: string, form: FormData): Promise<Result> {
  const terms = discountTerms(form);
  if (!terms.ok) return terms;
  const v = check(
    z.object({
      planId: uuid,
      versionId: uuid,
      label: z.string().trim().min(3, { error: "Ponle un nombre (mínimo 3 caracteres)." }).max(80),
      startsOn: dateField,
      endsOn: dateField,
    }),
    {
      planId,
      versionId,
      label: text(form, "label"),
      startsOn: text(form, "startsOn"),
      endsOn: text(form, "endsOn"),
    },
  );
  if (!v.ok) return v;
  const { label, startsOn, endsOn } = v.data;
  return done(
    await mutate(`/admin/plans/${planId}/versions/${versionId}/discounts`, "POST", { label, startsOn, endsOn, kind: terms.kind, value: terms.value }),
  );
}

export async function cancelPlanDiscountAction(id: string): Promise<Result> {
  return uuid.safeParse(id).success ? done(await mutate(`/admin/plan-discounts/${id}/cancel`, "POST", {})) : { ok: false, message: "Descuento no válido." };
}

export async function createDiscountCodeAction(form: FormData): Promise<Result> {
  const terms = discountTerms(form);
  if (!terms.ok) return terms;
  const v = check(
    z.object({
      code: z
        .string()
        .trim()
        .toUpperCase()
        .regex(/^[A-Z0-9_-]{3,30}$/, { error: "El código usa de 3 a 30 letras, números, guion o guion bajo." }),
      description: z.string().trim().max(120),
      planId: z.union([z.literal(""), uuid]),
      maxPayments: optionalCount,
      maxRedemptions: optionalCount,
      startsOn: optionalDate,
      endsOn: optionalDate,
    }),
    Object.fromEntries(["code", "description", "planId", "maxPayments", "maxRedemptions", "startsOn", "endsOn"].map((k) => [k, text(form, k)])),
  );
  if (!v.ok) return v;
  const body = Object.fromEntries(Object.entries(v.data).map(([k, val]) => [k, val === "" ? null : val]));
  return done(await mutate("/admin/discount-codes", "POST", { ...body, kind: terms.kind, value: terms.value }));
}

export async function setCodeActiveAction(id: string, isActive: boolean): Promise<Result> {
  return uuid.safeParse(id).success ? done(await mutate(`/admin/discount-codes/${id}`, "PATCH", { isActive })) : { ok: false, message: "Código no válido." };
}
