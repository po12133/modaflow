"use server";

import { z } from "zod";
import type { ActionResult } from "@modaflow/ui/types/actions";
import type { QrTarget } from "@/config/payment-qrs";
import { check, mutate, text } from "@/lib/actions";
import { qrApiPath, validQrTarget } from "@/lib/qr-target";

const expiry = z.union([
  z.literal(""),
  z.string().regex(/^20\d{2}-\d{2}-\d{2}$/, { error: "Fecha de vencimiento no válida: revisa el año (por ejemplo 2028)." }),
]);
const INVALID: ActionResult<null> = { ok: false, message: "QR no válido. Recarga la página e intenta de nuevo." };

export async function setQrExpiryAction(target: QrTarget | undefined, form: FormData): Promise<ActionResult<null>> {
  if (!validQrTarget(target)) return INVALID;
  const v = check(z.object({ expiresOn: expiry }), { expiresOn: text(form, "expiresOn") });
  if (!v.ok) return v;
  const res = await mutate(`${qrApiPath(target)}/expiry`, "PATCH", { expiresOn: v.data.expiresOn || null });
  return res.ok ? { ok: true, data: null } : res;
}

export async function removeQrAction(target: QrTarget | undefined): Promise<ActionResult<null>> {
  if (!validQrTarget(target)) return INVALID;
  const res = await mutate(qrApiPath(target), "DELETE");
  return res.ok ? { ok: true, data: null } : res;
}
