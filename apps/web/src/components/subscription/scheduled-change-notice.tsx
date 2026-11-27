"use client";

import { CalendarClock } from "lucide-react";
import { useState, useTransition } from "react";
import { formatDate } from "@modaflow/ui/lib/format";
import { cancelScheduledChangeAction } from "@/actions/plan-schedule";
import { exceedsProducts } from "@/lib/plan-change";
import type { Entitlements } from "@/types";

export function ScheduledChangeNotice({ sub, isOwner }: { sub: Entitlements; isOwner: boolean }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const change = sub.scheduledChange;
  if (!change) return null;

  function cancel() {
    setError(null);
    start(async () => {
      const res = await cancelScheduledChangeAction();
      if (!res.ok) setError(res.message);
    });
  }

  return (
    <section aria-label="Cambio de plan programado" className="grid gap-2 rounded-2xl border border-primary/30 bg-secondary/50 p-4 text-sm">
      <p className="flex items-start gap-2 font-semibold">
        <CalendarClock className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
        <span>
          Tu plan cambiará a <b>{change.name}</b> el {formatDate(change.from)}.{" "}
          {change.paid ? "Ya está cubierto." : `Puedes pagarlo por adelantado o hacerlo cuando venza ${sub.plan.name}.`}
        </span>
      </p>
      {exceedsProducts(sub.limits.products.used, change.maxProducts) && (
        <p className="text-xs font-semibold text-[#7a4f00]">
          {change.name} permite {change.maxProducts} productos y tienes {sub.limits.products.used} activos: no podrás crear más hasta bajar de ese número.
        </p>
      )}
      {isOwner && !change.paid && (
        <button type="button" onClick={cancel} disabled={pending} className="justify-self-start text-sm font-bold text-primary underline disabled:opacity-60">
          Cancelar el cambio y seguir con {sub.plan.name}
        </button>
      )}
      {error && (
        <p role="alert" className="text-xs font-semibold text-destructive">
          {error}
        </p>
      )}
    </section>
  );
}
