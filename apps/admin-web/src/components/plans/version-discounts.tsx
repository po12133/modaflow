import { formatMoney } from "@modaflow/ui/lib/format";
import { cancelPlanDiscountAction } from "@/actions/discounts";
import { ActionDialog } from "@/components/action-dialog";
import { termsLabel } from "@/lib/discount-form";
import type { PlanDiscountRow } from "@/types/discounts";

const MIN_CHARGE_CENTS = 100;

function state(d: PlanDiscountRow, today: string) {
  if (d.startsOn > today) return `programado del ${d.startsOn} al ${d.endsOn}`;
  if (d.endsOn < today) return `terminó el ${d.endsOn}`;
  return `vigente hasta el ${d.endsOn}`;
}

export function VersionDiscounts({
  discounts,
  priceCents,
  today,
  canEdit,
}: {
  discounts: PlanDiscountRow[];
  priceCents: number;
  today: string;
  canEdit: boolean;
}) {
  if (discounts.length === 0) return null;
  return (
    <ul className="grid gap-1">
      {discounts.map((d) => {
        const cents = d.kind === "PERCENT" ? Math.round((priceCents * d.value) / 100) : d.value;
        return (
          <li key={d.id} className="flex flex-wrap items-center gap-2 rounded-lg bg-secondary px-2 py-1 text-xs">
            <b>{d.label}</b>
            <span>
              −{termsLabel(d.kind, d.value)} · queda en {formatMoney(Math.max(priceCents - cents, MIN_CHARGE_CENTS) / 100)} · {state(d, today)}
            </span>
            {canEdit && d.endsOn >= today && (
              <ActionDialog
                trigger="Cancelar"
                danger
                title={`Cancelar "${d.label}"`}
                description="Las solicitudes de pago ya creadas conservan su monto con descuento; las nuevas se cobran al precio normal."
                confirm="Cancelar descuento"
                requireReason={false}
                action={cancelPlanDiscountAction.bind(null, d.id)}
              />
            )}
          </li>
        );
      })}
    </ul>
  );
}
