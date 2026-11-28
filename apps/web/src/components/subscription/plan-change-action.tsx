import Link from "next/link";
import { CalendarCheck } from "lucide-react";
import { formatDate } from "@modaflow/ui/lib/format";
import type { PaymentRequest, PlanDiscountOptions, PlatformMethod } from "@modaflow/ui/types/billing";
import { planActionFor } from "@/lib/plan-change";
import type { Entitlements, Plan } from "@/types";
import { PayPlanButton } from "./pay-plan-button";
import { ScheduleDowngradeButton } from "./schedule-downgrade-button";

interface Props {
  plan: Plan;
  sub: Entitlements;
  canPay: boolean;
  methods: PlatformMethod[];
  pending?: PaymentRequest;
  trialHref?: string | null;
  discounts?: PlanDiscountOptions;
}

const LINK = "inline-flex h-11 items-center justify-center rounded-xl px-4 text-sm font-bold";

export function PlanChangeAction({ plan, sub, canPay, methods, pending, trialHref, discounts }: Props) {
  if (pending?.toPlan.code === plan.code) {
    return (
      <Link href={`/dashboard/suscripcion/pago/${pending.id}`} className={`${LINK} bg-primary text-white`}>
        {pending.submittedAt ? "Ver pago en revisión" : "Continuar con el pago"}
      </Link>
    );
  }
  if (plan.isTrial && trialHref) {
    return (
      <Link href={trialHref} className={`${LINK} border bg-card`}>
        Usar la prueba gratis
      </Link>
    );
  }
  const action = planActionFor(sub, plan, canPay);
  const pay = (label: string, withDiscounts = true) => (
    <PayPlanButton planCode={plan.code} methods={methods} label={label} discounts={withDiscounts ? discounts : undefined} />
  );

  switch (action) {
    case "PAY":
      return pay(`Pagar plan ${plan.name}`);
    case "RENEW":
      return pay("Renovar este plan");
    case "UPGRADE":
      return (
        <div className="grid gap-1.5">
          {pay(`Subir a ${plan.name}`, false)}
          <p className="text-xs text-muted-foreground">Pagas solo la diferencia por los días que te quedan y mantienes tu fecha de vencimiento.</p>
        </div>
      );
    case "SCHEDULE":
      return <ScheduleDowngradeButton plan={plan} sub={sub} />;
    case "PREPAY":
      return pay(`Pagar ${plan.name} por adelantado`);
    case "SCHEDULED_PAID":
      return (
        <p className="flex items-center gap-2 rounded-xl bg-success/10 px-3 py-2.5 text-sm font-semibold text-success-foreground">
          <CalendarCheck className="size-4" aria-hidden="true" />
          Pagado · empieza el {sub.scheduledChange ? formatDate(sub.scheduledChange.from) : ""}
        </p>
      );
    default:
      return null;
  }
}
