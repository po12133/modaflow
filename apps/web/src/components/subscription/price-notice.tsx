import { formatDate, formatPrice } from "@modaflow/ui/lib/format";
import type { Entitlements } from "@/types";

export function PriceNotice({ sub }: { sub: Entitlements }) {
  const p = sub.pricing;
  if (!p || sub.plan.isTrial) return null;
  if (p.ended) {
    return (
      <p className="mt-3 rounded-xl bg-muted/70 px-3 py-2.5 text-sm">
        Tu próxima renovación será al precio actual del plan: {formatPrice(p.listPriceCents)}/mes.
      </p>
    );
  }
  return (
    <p className="mt-3 rounded-xl bg-success/10 px-3 py-2.5 text-sm text-success-foreground">
      Conservas tu precio de {formatPrice(sub.plan.priceCents)}/mes
      {p.keepsPriceUntil
        ? ` hasta el ${formatDate(`${p.keepsPriceUntil}T12:00:00`)}; después, ${formatPrice(p.listPriceCents)}/mes.`
        : " mientras mantengas este plan."}
    </p>
  );
}
