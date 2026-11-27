import { formatMoney } from "@modaflow/ui/lib/format";
import { cn } from "@modaflow/ui/lib/utils";
import { cancelPlanDiscountAction } from "@/actions/discounts";
import { ActionDialog } from "@/components/action-dialog";
import type { PromotionRow } from "@/types/discounts";
import type { AdminPlan } from "@/types/plans";
import { PromotionDialog } from "./promotion-dialog";

const MIN_CHARGE_CENTS = 100;

function state(p: PromotionRow, today: string) {
  if (p.canceledAt) return "cancelada";
  if (p.versionReplaced) return "terminó: el plan tiene una versión nueva";
  if (p.startsOn > today) return `programada del ${p.startsOn} al ${p.endsOn}`;
  if (p.endsOn < today) return `terminó el ${p.endsOn}`;
  return `vigente hasta el ${p.endsOn}`;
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
        const cents = p.kind === "PERCENT" ? Math.round((p.priceCents * p.value) / 100) : p.value;
        const active = !p.canceledAt && !p.versionReplaced && p.endsOn >= today;
        return (
          <li key={p.id} className={cn("flex flex-wrap items-center gap-3 rounded-xl border px-3 py-2", !active && "opacity-60")}>
            <div className="grid min-w-0 flex-1 gap-0.5">
              <span className="flex flex-wrap items-baseline gap-2">
                <b>{p.label}</b>
                <span className="text-sm font-bold text-primary">−{p.terms}</span>
                <span className="text-xs font-semibold">
                  {p.planName} ({p.versionCode})
                </span>
              </span>
              <span className="text-xs text-muted-foreground">
                Queda en {formatMoney(Math.max(p.priceCents - cents, MIN_CHARGE_CENTS) / 100)} · {state(p, today)} · {p.requests} pagos la usaron
              </span>
            </div>
            {canEdit && active && <PromotionDialog plans={plans} today={today} promotion={p} />}
            {canEdit && active && (
              <ActionDialog
                trigger="Cancelar"
                danger
                title={`Cancelar "${p.label}" en ${p.planName}`}
                description="Las solicitudes de pago ya creadas conservan su monto con descuento; las nuevas se cobran al precio normal."
                confirm="Cancelar promoción"
                requireReason={false}
                action={cancelPlanDiscountAction.bind(null, p.id)}
              />
            )}
          </li>
        );
      })}
    </ul>
  );
}
