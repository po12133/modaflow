import { formatMoney } from "@modaflow/ui/lib/format";
import { cn } from "@modaflow/ui/lib/utils";
import { cancelPlanDiscountAction, deletePromotionAction } from "@/actions/discounts";
import { ActionDialog } from "@/components/action-dialog";
import type { PromotionPlan, PromotionRow } from "@/types/discounts";
import type { AdminPlan } from "@/types/plans";
import { PromotionDialog } from "./promotion-dialog";

const MIN_CHARGE_CENTS = 100;

function state(p: PromotionRow, open: boolean, today: string) {
  if (p.canceledAt) return "cancelada";
  if (!open) return "terminó: sus planes tienen una versión nueva";
  if (p.startsOn > today) return `programada del ${p.startsOn} al ${p.endsOn}`;
  if (p.endsOn < today) return `terminó el ${p.endsOn}`;
  return `vigente hasta el ${p.endsOn}`;
}

function finalPrice(p: PromotionRow, plan: PromotionPlan) {
  const cents = p.kind === "PERCENT" ? Math.round((plan.priceCents * p.value) / 100) : p.value;
  return formatMoney(Math.max(plan.priceCents - cents, MIN_CHARGE_CENTS) / 100);
}

interface Props {
  rows: PromotionRow[];
  today: string;
  canEdit: boolean;
  plans: AdminPlan[];
}

export function PromotionsList({ rows, today, canEdit, plans }: Props) {
  if (rows.length === 0) return <p className="text-sm text-muted-foreground">No hay promociones.</p>;
  return (
    <ul className="grid gap-2">
      {rows.map((p) => {
        const open = p.plans.some((plan) => !plan.versionReplaced);
        const active = !p.canceledAt && open && p.endsOn >= today;
        return (
          <li key={p.id} className={cn("flex flex-wrap items-center gap-3 rounded-xl border px-3 py-2", !active && "opacity-60")}>
            <div className="grid min-w-0 flex-1 gap-0.5">
              <span className="flex flex-wrap items-baseline gap-2">
                <b>{p.label}</b>
                <span className="text-sm font-bold text-primary">−{p.terms}</span>
                <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-bold">1 uso por tienda</span>
              </span>
              <span className="text-xs">{p.plans.map((plan) => `${plan.planName} queda en ${finalPrice(p, plan)}`).join(" · ")}</span>
              <span className="text-xs text-muted-foreground">
                {state(p, open, today)} · {p.requests} pagos la usaron
              </span>
            </div>
            {canEdit && (active || p.deletable) && (
              <div className="flex flex-wrap gap-2">
                {active && <PromotionDialog plans={plans} today={today} promotion={p} />}
                {active && (
                  <ActionDialog
                    trigger="Cancelar"
                    danger
                    title={`Cancelar "${p.label}"`}
                    description="Se cancela en todos sus planes. Las solicitudes de pago ya creadas conservan su monto con descuento; las nuevas se cobran al precio normal."
                    confirm="Cancelar promoción"
                    requireReason={false}
                    action={cancelPlanDiscountAction.bind(null, p.id)}
                  />
                )}
                {p.deletable && (
                  <ActionDialog
                    trigger="Eliminar"
                    danger
                    title={`Eliminar "${p.label}"`}
                    description="Ningún pago la usó, así que se puede eliminar por completo en todos sus planes. Esta acción no se puede deshacer."
                    confirm="Eliminar promoción"
                    requireReason={false}
                    action={deletePromotionAction.bind(null, p.id)}
                  />
                )}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
