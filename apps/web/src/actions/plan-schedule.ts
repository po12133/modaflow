"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { api } from "@/lib/api";
import { type ActionResult, fail } from "./result";

const planCode = z.string().regex(/^[a-z0-9_-]{2,32}$/);

export async function scheduleDowngradeAction(code: string): Promise<ActionResult<null>> {
  const parsed = planCode.safeParse(code);
  if (!parsed.success) return { ok: false, message: "Elige un plan válido." };
  try {
    await api("/subscription/scheduled-change", { method: "POST", body: { planCode: parsed.data } });
  } catch (error) {
    return fail(error);
  }
  refresh();
  return { ok: true, data: null };
}

export async function cancelScheduledChangeAction(): Promise<ActionResult<null>> {
  try {
    await api("/subscription/scheduled-change", { method: "DELETE" });
  } catch (error) {
    return fail(error);
  }
  refresh();
  return { ok: true, data: null };
}
