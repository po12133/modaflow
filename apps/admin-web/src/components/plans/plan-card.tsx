import { formatMoney } from "@modaflow/ui/lib/format";
import { PlanEditor } from "@/components/plan-editor";
import type { AdminPlan } from "@/types/admin";
import { NewVersionDialog } from "./new-version-dialog";

const CATALOG = { NONE: "No", TEMPORARY: "Solo en prueba", FULL: "Sí" } as const;

export function PlanCard({ plan: p, canEdit, noticeDays }: { plan: AdminPlan; canEdit: boolean; noticeDays: number }) {
  return (
    <li className="grid content-start gap-2 rounded-2xl border bg-card p-4 shadow-sm">
      <div>
        <b className="text-lg">{p.name}</b>
        <p className="text-xs text-muted-foreground">
          <span className="font-mono">{p.currentVersionCode ?? `v${p.currentVersion ?? 1}`}</span> · {p.subscriptions} suscripciones{p.isActive ? "" : " · no disponible"}
        </p>
      </div>
      <p className="text-2xl font-extrabold text-primary">
        {formatMoney(p.priceCents / 100)}
        <span className="text-sm font-semibold text-muted-foreground"> / {p.isTrial ? `${p.durationDays} días` : "mes"}</span>
      </p>
      <dl className="grid grid-cols-2 gap-1 text-xs">
        <dt className="text-muted-foreground">Productos</dt><dd>{p.maxProducts}</dd>
        <dt className="text-muted-foreground">Créditos IA</dt><dd>{p.aiAnalysesLimit}</dd>
        <dt className="text-muted-foreground">Usuarios</dt><dd>{p.maxUsers}</dd>
        <dt className="text-muted-foreground">Sucursales</dt><dd>{p.maxBranches}</dd>
        <dt className="text-muted-foreground">Reportes avanzados</dt><dd>{p.advancedReports ? "Sí" : "No"}</dd>
        <dt className="text-muted-foreground">Catálogo online</dt><dd>{CATALOG[p.onlineCatalog]}</dd>
      </dl>
      {canEdit && (
        <div className="flex flex-wrap gap-2">
          <PlanEditor plan={p} />
          {!p.isTrial && <NewVersionDialog plan={p} noticeDays={noticeDays} />}
        </div>
      )}
    </li>
  );
}
