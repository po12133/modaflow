"use server";

import { z } from "zod";
import type { ActionResult } from "@modaflow/ui/types/actions";
import { check, mutate, text, uuid } from "@/lib/actions";

const schema = z.object({
  version: z.union([z.literal(""), uuid]),
  expiresOn: z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { error: "Fecha de vencimiento no válida." })]),
});

export async function setQrExpiryAction(version: string | null, form: FormData): Promise<ActionResult<null>> {
  const v = check(schema, { version: version ?? "", expiresOn: text(form, "expiresOn") });
  if (!v.ok) return v;
  const path = v.data.version ? `/admin/settings/plan-qrs/${v.data.version}/expiry` : "/admin/settings/payment-qr/expiry";
  const res = await mutate(path, "PATCH", { expiresOn: v.data.expiresOn || null });
  return res.ok ? { ok: true, data: null } : res;
}
