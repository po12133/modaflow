"use server";

import { z } from "zod";
import type { ActionResult } from "@modaflow/ui/types/actions";
import { check, mutate, reason, text, uuid } from "@/lib/actions";
import { invalidPrice, planBody } from "@/lib/plan-form";

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { error: "Indica la fecha." });

export async function newPlanVersionAction(planId: string, form: FormData): Promise<ActionResult<null>> {
  const body = planBody(form);
  const keepPrevious = text(form, "keepPrevious");
  const honoredUntil = text(form, "honoredUntil");
  const v = check(
    z.object({
      id: uuid,
      reason,
      keepPrevious: z.enum(["FOREVER", "UNTIL"], { error: "Elige si las tiendas actuales conservan su precio." }),
      honoredUntil: keepPrevious === "UNTIL" ? date : z.string(),
    }),
    { id: planId, reason: body.reason, keepPrevious, honoredUntil },
  );
  if (!v.ok) return v;
  if (invalidPrice(body.priceCents)) return { ok: false, message: "Precio no válido." };
  const res = await mutate(`/admin/plans/${planId}/versions`, "POST", { ...body, keepPrevious, ...(keepPrevious === "UNTIL" && { honoredUntil }) });
  return res.ok ? { ok: true, data: null } : res;
}

export async function setVersionHonorAction(planId: string, versionId: string, form: FormData): Promise<ActionResult<null>> {
  const forever = text(form, "keep") === "FOREVER";
  const v = check(z.object({ planId: uuid, versionId: uuid, reason, honoredUntil: forever ? z.string() : date }), {
    planId,
    versionId,
    reason: text(form, "reason"),
    honoredUntil: text(form, "honoredUntil"),
  });
  if (!v.ok) return v;
  const res = await mutate(`/admin/plans/${planId}/versions/${versionId}/honor`, "PATCH", {
    honoredUntil: forever ? null : v.data.honoredUntil,
    reason: v.data.reason,
  });
  return res.ok ? { ok: true, data: null } : res;
}
