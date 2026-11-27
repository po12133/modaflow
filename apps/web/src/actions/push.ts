"use server";

import { z } from "zod";
import type { ActionResult } from "@modaflow/ui/types/actions";
import { api } from "@/lib/api";

const device = z.object({ token: z.string().min(20).max(512), userAgent: z.string().max(300).optional() });

async function send(path: string, input: unknown): Promise<ActionResult<null>> {
  const parsed = device.safeParse(input);
  if (!parsed.success) return { ok: false, message: "No se pudo identificar este dispositivo." };
  try {
    await api(path, { method: "POST", body: parsed.data });
    return { ok: true, data: null };
  } catch {
    return { ok: false, message: "No pudimos guardar la preferencia. Intenta de nuevo." };
  }
}

export async function registerPushDeviceAction(token: string, userAgent: string): Promise<ActionResult<null>> {
  return send("/push/devices", { token, userAgent: userAgent.slice(0, 300) });
}

export async function removePushDeviceAction(token: string): Promise<ActionResult<null>> {
  return send("/push/devices/remove", { token });
}
