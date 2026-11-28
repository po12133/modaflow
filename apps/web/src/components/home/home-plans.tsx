import Link from "next/link";
import { Suspense } from "react";
import { PlanCards } from "@/components/plans/plan-cards";
import { PlansTable } from "@/components/plans/plans-table";
import { Button } from "@modaflow/ui/components/ui/button";
import { buyPlanPath } from "@/config/plan-intent";
import { getPlans } from "@/lib/dal";

async function Plans() {
  const plans = await getPlans().catch(() => null);
  if (!plans) {
    return (
      <p role="alert" className="rounded-2xl border bg-card p-6 text-center text-sm text-muted-foreground">
        No pudimos cargar los planes en este momento. Intenta de nuevo en unos minutos.
      </p>
    );
  }
  return (
    <div className="grid gap-10">
      <PlanCards
        plans={plans}
        renderAction={(plan) => (
          <Button asChild size="lg" variant={plan.isRecommended ? "default" : "outline"} className="h-11 w-full">
            <Link href={plan.isTrial ? "/registro" : buyPlanPath(plan.code)}>{plan.isTrial ? "Empezar gratis" : `Comprar ${plan.name}`}</Link>
          </Button>
        )}
      />
      <div className="grid gap-4">
        <h3 className="text-center text-2xl font-extrabold tracking-tight">Compara los planes</h3>
        <PlansTable plans={plans} />
      </div>
    </div>
  );
}

export function HomePlans() {
  return (
    <section id="planes" aria-labelledby="planes-title" className="scroll-mt-20 bg-white py-14">
      <div className="mx-auto max-w-6xl px-4">
        <p className="text-center text-xs font-extrabold tracking-[0.14em] text-primary uppercase">Planes</p>
        <h2 id="planes-title" className="mt-2 text-center text-3xl font-extrabold tracking-tight sm:text-4xl">
          Elige el plan que acompaña a tu tienda
        </h2>
        <div className="mt-10">
          <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-muted" aria-label="Cargando planes" />}>
            <Plans />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
