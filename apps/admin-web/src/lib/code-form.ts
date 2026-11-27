import { z } from "zod";
import { text } from "@/lib/form-data";
import { discountTerms, optionalCount, optionalDate } from "@/lib/discount-form";
import type { CodeType } from "@/types/discounts";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TYPES: CodeType[] = ["DISCOUNT", "FREE_DAYS", "FREE_PLAN"];

const common = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9_-]{3,30}$/, { error: "El código usa de 3 a 30 letras, números, guion o guion bajo." }),
  description: z.string().trim().max(120),
  maxRedemptions: optionalCount,
  startsOn: optionalDate,
  endsOn: optionalDate,
});

export type CodeBody = Record<string, string | number | string[] | null>;
type Built = { ok: true; body: CodeBody } | { ok: false; message: string };

const count = (raw: string, max: number): number | null => {
  const n = Number(raw);
  return Number.isInteger(n) && n >= 1 && n <= max ? n : null;
};

function commissionFields(form: FormData): Built {
  if (form.get("commissionEnabled") !== "on") return { ok: true, body: { commissionPercent: null, commissionPayee: null } };
  const percent = count(text(form, "commissionPercent"), 100);
  if (!percent) return { ok: false, message: "La comisión va de 1 a 100 %." };
  const payee = text(form, "commissionPayee").trim();
  if (payee.length < 2 || payee.length > 120) return { ok: false, message: "Indica a quién se le paga la comisión." };
  return { ok: true, body: { commissionPercent: percent, commissionPayee: payee } };
}

function typeFields(type: CodeType, form: FormData): Built {
  if (type === "DISCOUNT") {
    const terms = discountTerms(form);
    if (!terms.ok) return terms;
    const maxPayments = text(form, "maxPayments");
    if (maxPayments && !count(maxPayments, 120)) return { ok: false, message: "Los pagos con descuento van de 1 a 120." };
    const commission = commissionFields(form);
    if (!commission.ok) return commission;
    return { ok: true, body: { kind: terms.kind, value: terms.value, maxPayments: maxPayments ? Number(maxPayments) : null, ...commission.body } };
  }
  const amount = count(text(form, "giftAmount"), text(form, "giftUnit") === "months" ? 12 : 365);
  if (!amount) return { ok: false, message: "Indica de 1 a 365 días o de 1 a 12 meses gratis." };
  if (type === "FREE_DAYS") return { ok: true, body: { giftDays: amount } };
  const giftPlanId = text(form, "giftPlanId");
  if (!UUID.test(giftPlanId)) return { ok: false, message: "Elige el plan que se regala." };
  return { ok: true, body: text(form, "giftUnit") === "months" ? { giftPlanId, giftMonths: amount } : { giftPlanId, giftDays: amount } };
}

export function buildCodeBody(form: FormData): Built {
  const type = text(form, "type") as CodeType;
  if (!TYPES.includes(type)) return { ok: false, message: "Elige el tipo de código." };
  const base = common.safeParse(Object.fromEntries(["code", "description", "maxRedemptions", "startsOn", "endsOn"].map((k) => [k, text(form, k)])));
  if (!base.success) return { ok: false, message: base.error.issues[0]?.message ?? "Revisa los campos." };
  const fields = typeFields(type, form);
  if (!fields.ok) return fields;
  const planIds = form.getAll("planIds").filter((v): v is string => typeof v === "string" && UUID.test(v));
  const baseBody = Object.fromEntries(Object.entries(base.data).map(([k, v]) => [k, v === "" ? null : v]));
  return { ok: true, body: { ...baseBody, type, planIds, ...fields.body } };
}
