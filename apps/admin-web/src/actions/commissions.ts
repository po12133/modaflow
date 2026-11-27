"use server";

import type { ActionResult } from "@modaflow/ui/types/actions";
import { mutate } from "@/lib/actions";

export async function payCommissionsAction(payee: string): Promise<ActionResult<null>> {
  const name = payee.trim();
  if (name.length < 2 || name.length > 120) return { ok: false, message: "Persona no válida." };
  const res = await mutate("/admin/commissions/pay", "POST", { payee: name });
  return res.ok ? { ok: true, data: null } : res;
}
