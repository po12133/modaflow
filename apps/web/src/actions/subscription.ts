"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { api, ApiError } from "@/lib/api";
import type { ActionResult } from "@modaflow/ui/types/actions";
import type { PaymentRequest, PlatformMethod, RedeemedKind } from "@modaflow/ui/types/billing";

const uuid = z.string().uuid();
const DISCOUNT_CHOICE = /^(none|promo:[0-9a-f-]{36}|grant:[0-9a-f-]{36})$/;

function fail(error: unknown): ActionResult<never> {
  if (error instanceof ApiError) {
    if (error.status === 401) redirect("/login");
    return { ok: false, code: error.code, message: error.message || "Ocurrió un error inesperado." };
  }
  return { ok: false, message: "No pudimos conectar con el servidor. Intenta de nuevo." };
}

export async function createPaymentRequestAction(planCode: string, method: "QR" | "TRANSFER", discount?: string): Promise<ActionResult<{ id: string }>> {
  const parsed = z
    .object({
      planCode: z.string().regex(/^[a-z0-9_-]{2,32}$/),
      method: z.enum(["QR", "TRANSFER"]),
      discount: z.string().regex(DISCOUNT_CHOICE).optional(),
    })
    .safeParse({ planCode, method, discount });
  if (!parsed.success) return { ok: false, message: "Elige un plan y un método de pago." };
  try {
    const req = await api<PaymentRequest>("/subscription/payment-requests", { method: "POST", body: parsed.data });
    return { ok: true, data: { id: req.id } };
  } catch (error) {
    return fail(error);
  }
}

export async function submitPaymentAction(id: string): Promise<ActionResult<null>> {
  if (!uuid.safeParse(id).success) return { ok: false, message: "Solicitud no válida." };
  try {
    await api(`/subscription/payment-requests/${id}/submit`, { method: "POST" });
  } catch (error) {
    return fail(error);
  }
  refresh();
  return { ok: true, data: null };
}

export async function changePaymentMethodAction(id: string, method: PlatformMethod): Promise<ActionResult<null>> {
  if (!uuid.safeParse(id).success || !z.enum(["QR", "TRANSFER"]).safeParse(method).success) return { ok: false, message: "Elige un método de pago." };
  try {
    await api(`/subscription/payment-requests/${id}/method`, { method: "PATCH", body: { method } });
  } catch (error) {
    return fail(error);
  }
  refresh();
  return { ok: true, data: null };
}

export async function cancelPaymentAction(id: string): Promise<ActionResult<null>> {
  if (!uuid.safeParse(id).success) return { ok: false, message: "Solicitud no válida." };
  try {
    await api(`/subscription/payment-requests/${id}/cancel`, { method: "POST" });
  } catch (error) {
    return fail(error);
  }
  refresh();
  return { ok: true, data: null };
}

export async function redeemCodeAction(form: FormData): Promise<ActionResult<RedeemedKind>> {
  const parsed = z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9_-]{3,30}$/)
    .safeParse(String(form.get("code") ?? ""));
  if (!parsed.success) return { ok: false, message: "Escribe un código válido: letras, números, guion o guion bajo." };
  let redeemed: RedeemedKind;
  try {
    ({ redeemed } = await api<{ redeemed: RedeemedKind }>("/subscription/discounts/redeem", { method: "POST", body: { code: parsed.data } }));
  } catch (error) {
    return fail(error);
  }
  refresh();
  return { ok: true, data: redeemed };
}

export async function removeDiscountAction(id: string): Promise<ActionResult<null>> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return { ok: false, message: "Descuento no válido. Recarga la página." };
  try {
    await api(`/subscription/discounts/${id}`, { method: "DELETE" });
  } catch (error) {
    return fail(error);
  }
  refresh();
  return { ok: true, data: null };
}
