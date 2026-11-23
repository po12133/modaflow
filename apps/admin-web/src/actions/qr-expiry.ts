"use server";

import { z } from "zod";
import type { ActionResult } from "@modaflow/ui/types/actions";
import { check, mutate, text } from "@/lib/actions";

const schema = z.object({
  plan: z.union([z.literal(""), z.string().regex(/^[a-z0-9-]{2,32}$/)]),
  expiresOn: z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { error: "Fecha de vencimiento no válida." })]),
});

export async function setQrExpiryAction(plan: string | null, form: FormData): Promise<ActionResult<null>> {
  const v = check(schema, { plan: plan ?? "", expiresOn: text(form, "expiresOn") });
  if (!v.ok) return v;
  const path = v.data.plan ? `/admin/settings/plan-qrs/${v.data.plan}/expiry` : "/admin/settings/payment-qr/expiry";
  const res = await mutate(path, "PATCH", { expiresOn: v.data.expiresOn || null });
  return res.ok ? { ok: true, data: null } : res;
}
