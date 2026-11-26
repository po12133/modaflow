import { text } from "@/lib/actions";

export function referralBody(form: FormData) {
  const kind = text(form, "referralDiscountKind") === "AMOUNT" ? "AMOUNT" : "PERCENT";
  const value = Number(text(form, "referralDiscountValue").replace(",", "."));
  return {
    referralEnabled: form.get("referralEnabled") === "on",
    referralDiscountKind: kind,
    referralDiscountValue: kind === "AMOUNT" ? Math.round(value * 100) : value,
    referralPayments: Number(text(form, "referralPayments")),
    referralRewardDays: Number(text(form, "referralRewardDays")),
  };
}
