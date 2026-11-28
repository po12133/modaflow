import { ShoppingBag } from "lucide-react";
import type { PlanDiscountOptions, PlatformMethod } from "@modaflow/ui/types/billing";
import { planActionFor } from "@/lib/plan-change";
import type { Entitlements, Plan } from "@/types";
import { PlanChangeAction } from "./plan-change-action";

interface Props {
  plan: Plan | undefined;
  sub: Entitlements;
  canPay: boolean;
  methods: PlatformMethod[];
  discounts?: PlanDiscountOptions;
}

export function PlanIntentCard({ plan, sub, canPay, methods, discounts }: Props) {
  if (!plan || plan.isTrial || planActionFor(sub, plan, canPay) === "NONE") return null;
  return (
    <section
      aria-labelledby="plan-intent-title"
      className="grid gap-3 rounded-2xl border-2 border-primary bg-card p-4 shadow-sm sm:grid-cols-[1fr_auto] sm:items-center"
    >
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-brand-gradient text-white">
          <ShoppingBag className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2 id="plan-intent-title" className="font-extrabold">
            Completa la compra del plan {plan.name}
          </h2>
          <p className="text-sm text-muted-foreground">Elige cómo pagar y te mostramos el QR. Tu plan se activa cuando confirmemos el pago.</p>
        </div>
      </div>
      <div className="sm:min-w-56">
        <PlanChangeAction plan={plan} sub={sub} canPay={canPay} methods={methods} discounts={discounts} />
      </div>
    </section>
  );
}
