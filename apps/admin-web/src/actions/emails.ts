"use server";

import { z } from "zod";
import type { ActionResult } from "@modaflow/ui/types/actions";
import { check, mutate, uuid } from "@/lib/actions";

const kind = z.string().regex(/^[A-Z_]{2,40}$/);

export async function toggleEmailKindAction(k: string, enabled: boolean): Promise<ActionResult<null>> {
  const v = check(kind, k);
  if (!v.ok) return v;
  const res = await mutate(`/admin/emails/kinds/${v.data}`, "PATCH", { enabled });
  return res.ok ? { ok: true, data: null } : res;
}

export async function resendEmailAction(id: string): Promise<ActionResult<{ status: string }>> {
  const v = check(uuid, id);
  if (!v.ok) return v;
  return mutate<{ status: string }>(`/admin/emails/${v.data}/resend`, "POST");
}
