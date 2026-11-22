import type { ActionResult } from "@modaflow/ui/types/actions";
import { RECEIPT_MAX_BYTES } from "@/config/expenses";

export async function uploadExpenseReceipt(id: string, file: File): Promise<ActionResult<null>> {
  if (file.size > RECEIPT_MAX_BYTES) return { ok: false, message: "El comprobante supera los 10 MB." };
  const body = new FormData();
  body.append("file", file);
  try {
    const res = await fetch(`/api/expenses/${encodeURIComponent(id)}/receipt`, { method: "POST", body });
    if (res.ok) return { ok: true, data: null };
    const err = (await res.json().catch(() => null)) as { message?: string } | null;
    return { ok: false, message: err?.message ?? "No se pudo subir el comprobante." };
  } catch {
    return { ok: false, message: "No pudimos conectar con el servidor." };
  }
}

export const todayInLaPaz = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/La_Paz" });
