import { Check, Minus } from "lucide-react";
import { formatDate, STATUS_LABELS } from "@modaflow/ui/lib/format";
import type { Entitlements } from "@/types";
import { PriceNotice } from "./price-notice";
import { cn } from "@modaflow/ui/lib/utils";

const FEATURE_LABELS = {
  inventoryAndSales: "Inventario y ventas",
  advancedReports: "Reportes avanzados",
  onlineCatalog: "Catálogo online",
  catalogAnalytics: "Analítica del catálogo",
} as const;

export function CurrentPlanCard({ sub, chosenPlanName }: { sub: Entitlements; chosenPlanName?: string }) {
  const awaitingPayment = sub.status === "PENDING_PAYMENT";
  const details: [string, string][] = awaitingPayment
    ? []
    : [
        ["Fecha de inicio", formatDate(sub.startedAt)],
        [sub.isOperational ? "Vence el" : "Venció el", formatDate(sub.expiresAt)],
        ["Días restantes", String(sub.daysRemaining)],
      ];
  if (sub.dataRetentionUntil && !awaitingPayment) details.push(["Datos conservados hasta", formatDate(sub.dataRetentionUntil)]);
  return (
    <div className="rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
      <h2 className="text-sm font-semibold text-muted-foreground">{awaitingPayment ? "Plan elegido" : "Plan actual"}</h2>
      <p className="mt-1 flex flex-wrap items-center gap-2 text-2xl font-extrabold">
        {awaitingPayment ? (chosenPlanName ?? sub.plan.name) : sub.plan.name}
        <span
          className={cn(
            "rounded-full px-2.5 py-0.5 text-xs font-bold",
            sub.isOperational ? "bg-success/15 text-success-foreground" : "bg-destructive/10 text-destructive",
          )}
        >
          {STATUS_LABELS[sub.status]}
        </span>
      </p>
      <PriceNotice sub={sub} />
      {details.length > 0 && (
        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
          {details.map(([label, value]) => (
            <div key={label} className="rounded-xl bg-muted/70 px-3 py-2.5">
              <dt className="text-xs font-semibold text-muted-foreground">{label}</dt>
              <dd className="font-extrabold">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {sub.status === "SUSPENDED" ? (
        <p className="mt-4 rounded-xl bg-[#fdeeee] px-3 py-2.5 text-sm text-[#9b1f26]">
          Tu negocio está suspendido. Escribe a soporte de ModaFlow para reactivarlo.
        </p>
      ) : awaitingPayment ? (
        <p className="mt-4 rounded-xl bg-[#fff7e6] px-3 py-2.5 text-sm text-[#7a4f00]">
          Elegiste este plan. Cuando aprobemos tu pago configuras tu tienda y accedes a todo el panel.
        </p>
      ) : (
        !sub.isOperational && (
          <p className="mt-4 rounded-xl bg-[#fdeeee] px-3 py-2.5 text-sm text-[#9b1f26]">
            Tu panel está pausado hasta que pagues un plan. Tus datos siguen guardados y vuelven a estar disponibles al pagar.
          </p>
        )
      )}
      <ul className="mt-4 grid grid-cols-2 gap-1.5 text-sm">
        {(Object.keys(FEATURE_LABELS) as (keyof typeof FEATURE_LABELS)[]).map((key) => (
          <li key={key} className={cn("flex items-center gap-2", !sub.features[key] && "text-muted-foreground")}>
            {sub.features[key] ? (
              <Check className="size-4 text-success-foreground" aria-hidden="true" />
            ) : (
              <Minus className="size-4 text-muted-foreground/50" aria-hidden="true" />
            )}
            {FEATURE_LABELS[key]}
            <span className="sr-only">{sub.features[key] ? "incluido" : "no incluido"}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
