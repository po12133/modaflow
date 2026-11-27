"use client";

import { LoaderCircle } from "lucide-react";
import { useState, useTransition } from "react";
import { formatDate } from "@modaflow/ui/lib/format";
import { scheduleDowngradeAction } from "@/actions/plan-schedule";
import { exceedsProducts } from "@/lib/plan-change";
import type { Entitlements, Plan } from "@/types";

export function ScheduleDowngradeButton({ plan, sub }: { plan: Plan; sub: Entitlements }) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const tooMany = exceedsProducts(sub.limits.products.used, plan.limits.products);

  function schedule() {
    setError(null);
    start(async () => {
      const res = await scheduleDowngradeAction(plan.code);
      if (res.ok) setConfirming(false);
      else setError(res.message);
    });
  }

  if (!confirming) {
    return (
      <button type="button" onClick={() => setConfirming(true)} className="h-11 w-full rounded-xl border bg-card px-4 text-sm font-bold">
        Bajar a {plan.name} al vencer
      </button>
    );
  }

  return (
    <div className="grid gap-2 rounded-xl bg-muted/70 p-3 text-sm">
      <p>
        Seguirás con {sub.plan.name} hasta el <b>{formatDate(sub.expiresAt)}</b>. Desde ese día tu plan será {plan.name}; no se devuelve lo ya pagado.
      </p>
      {tooMany && (
        <p className="rounded-lg bg-[#fff7e6] px-2.5 py-1.5 text-xs font-semibold text-[#7a4f00]">
          Tienes {sub.limits.products.used} productos activos y {plan.name} permite {plan.limits.products}. No podrás crear más hasta bajar de ese número.
        </p>
      )}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={schedule}
          disabled={pending}
          className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-primary text-sm font-bold text-white disabled:opacity-60"
        >
          {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
          Programar cambio
        </button>
        <button type="button" onClick={() => setConfirming(false)} className="h-10 rounded-xl border bg-card px-4 text-sm font-bold">
          No
        </button>
      </div>
      {error && (
        <p role="alert" className="text-xs font-semibold text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
