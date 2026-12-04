import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/common";
import { PlanCards } from "@/components/plans/plan-cards";
import { PlansTable } from "@/components/plans/plans-table";
import { CurrentPlanCard } from "@/components/subscription/current-plan-card";
import { DiscountsCard } from "@/components/subscription/discounts-card";
import { PendingPaymentBanner } from "@/components/subscription/pending-payment-banner";
import { PlanChangeAction } from "@/components/subscription/plan-change-action";
import { PlanIntentCard } from "@/components/subscription/plan-intent-card";
import { ScheduledChangeNotice } from "@/components/subscription/scheduled-change-notice";
import { UsageCard } from "@/components/subscription/usage-card";
import { PLAN_LOCKED_NOTE } from "@/config/plan-locks";
import { getAccountContext, getPlans } from "@/lib/dal";
import { parsePlanCode } from "@/lib/plan-intent";
import { getDiscountOptions, getDiscounts, getPaymentInfo, getPaymentRequests } from "@/services/billing";

export const metadata: Metadata = { title: "Suscripción" };

export const instant = false;

export default async function SubscriptionPage({ searchParams }: PageProps<"/dashboard/suscripcion">) {
  const [{ me, subscription: sub }, plans, info, payments, discounts, options, params] = await Promise.all([
    getAccountContext(),
    getPlans(),
    getPaymentInfo(),
    getPaymentRequests(),
    getDiscounts(),
    getDiscountOptions(),
    searchParams,
  ]);
  const optionsFor = (code: string) => options.find((o) => o.planCode === code);
  const pending = payments.find((p) => p.status === "PENDING");
  const isOwner = me.membership.role === "OWNER" && !me.membership.demoMode;
  const lockedNote = PLAN_LOCKED_NOTE[me.membership.demoMode ? "demo" : "role"];
  const canPay = isOwner && sub.status !== "SUSPENDED" && !pending?.submittedAt;
  const awaitingPayment = sub.status === "PENDING_PAYMENT";
  const trialHref = awaitingPayment && isOwner && me.trialAvailable && !pending?.submittedAt ? "/onboarding?prueba=1" : null;
  const wanted = plans.find((p) => p.code === parsePlanCode(params.plan) && p.code !== pending?.toPlan.code);

  return (
    <div className="grid min-w-0 gap-6 *:min-w-0">
      <PageHeader
        title="Suscripción"
        description={awaitingPayment ? "Paga tu plan para configurar tu tienda o elige otro plan." : "Tu plan, su consumo y los planes disponibles."}
      />
      <section className="grid gap-4 lg:grid-cols-2">
        <CurrentPlanCard sub={sub} chosenPlanName={pending?.toPlan.name} />
        {!awaitingPayment && <UsageCard sub={sub} />}
      </section>
      <PendingPaymentBanner pending={pending} canCancel={isOwner} />
      <PlanIntentCard plan={wanted} sub={sub} canPay={canPay} methods={info.methods} discounts={wanted && optionsFor(wanted.code)} />
      <ScheduledChangeNotice sub={sub} isOwner={isOwner} />
      <DiscountsCard view={discounts} isOwner={isOwner} />
      <section aria-labelledby="plans-title" className="grid gap-4">
        <h2 id="plans-title" className="text-lg font-extrabold">
          Planes
        </h2>
        <PlanCards
          plans={plans}
          currentPlanCode={awaitingPayment ? undefined : sub.plan.code}
          currentPriceCents={sub.pricing && !sub.pricing.ended ? sub.plan.priceCents : undefined}
          hidePromo={!discounts.firstPurchase}
          renderAction={(plan) => (
            <PlanChangeAction
              plan={plan}
              sub={sub}
              canPay={canPay}
              methods={info.methods}
              pending={pending}
              trialHref={trialHref}
              discounts={optionsFor(plan.code)}
            />
          )}
        />
        {!isOwner && <p className="text-sm text-muted-foreground">{lockedNote}</p>}
        <PlansTable plans={plans} />
      </section>
    </div>
  );
}
