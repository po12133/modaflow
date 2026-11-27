import { z } from "zod";
import { text } from "@/lib/form-data";
import type { DiscountKind } from "@/types/discounts";

export const dateField = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { error: "Indica la fecha." });
export const optionalDate = z.union([z.literal(""), dateField]);
export const optionalCount = z.union([z.literal(""), z.coerce.number().int().min(1, { error: "Usa un número mayor a cero." })]);

/** Reads "kind" and "value" (percent, or bolivianos for a fixed amount) and returns the API value: percent or cents. */
export function discountTerms(form: FormData): { ok: true; kind: DiscountKind; value: number } | { ok: false; message: string } {
  const kind = text(form, "kind") === "AMOUNT" ? "AMOUNT" : "PERCENT";
  const raw = Number(text(form, "value").replace(",", "."));
  if (!Number.isFinite(raw) || raw <= 0) return { ok: false, message: "Indica un descuento mayor a cero." };
  if (kind === "PERCENT" && (!Number.isInteger(raw) || raw > 99)) return { ok: false, message: "El porcentaje es un número entero de 1 a 99." };
  return { ok: true, kind, value: kind === "PERCENT" ? raw : Math.round(raw * 100) };
}

export const termsLabel = (kind: DiscountKind, value: number) => (kind === "PERCENT" ? `${value} %` : `Bs ${(value / 100).toFixed(2)}`);
