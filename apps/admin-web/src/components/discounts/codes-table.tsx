import { formatDate } from "@modaflow/ui/lib/format";
import { cn } from "@modaflow/ui/lib/utils";
import { CODE_TYPE_LABELS } from "@/config/discounts";
import type { DiscountCodeRow } from "@/types/discounts";
import type { AdminPlan } from "@/types/plans";
import { deleteDiscountCodeAction } from "@/actions/discounts";
import { ActionDialog } from "@/components/action-dialog";
import { CodeDialog } from "./code-dialog";
import { CodeToggle } from "./code-toggle";

function validity(c: DiscountCodeRow) {
  if (c.startsOn && c.endsOn) return `del ${c.startsOn} al ${c.endsOn}`;
  if (c.endsOn) return `hasta el ${c.endsOn}`;
  if (c.startsOn) return `desde el ${c.startsOn}`;
  return "sin fecha límite";
}

function scope(c: DiscountCodeRow) {
  const plans = c.planNames.length > 0 ? c.planNames.join(", ") : "cualquier plan";
  if (c.type !== "DISCOUNT") return `para tiendas con ${plans}`;
  const payments = c.maxPayments ? `${c.maxPayments} ${c.maxPayments === 1 ? "pago" : "pagos"}` : "todos los pagos";
  const commission = c.commissionPercent ? ` · comisión ${c.commissionPercent} % para ${c.commissionPayee}` : "";
  return `${payments} · ${plans}${commission}`;
}

interface Props {
  codes: DiscountCodeRow[];
  canEdit: boolean;
  plans: AdminPlan[];
  today: string;
}

export function CodesTable({ codes, canEdit, plans, today }: Props) {
  if (codes.length === 0) return <p className="text-sm text-muted-foreground">Todavía no hay códigos.</p>;
  return (
    <ul className="grid gap-2">
      {codes.map((c) => (
        <li key={c.id} className={cn("flex flex-wrap items-center gap-3 rounded-xl border px-3 py-2", !c.isActive && "opacity-60")}>
          <div className="grid min-w-0 flex-1 gap-0.5">
            <span className="flex flex-wrap items-baseline gap-2">
              <b className="font-mono">{c.code}</b>
              <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-bold">{CODE_TYPE_LABELS[c.type]}</span>
              <span className="text-sm font-bold text-primary">{c.benefit}</span>
              {!c.isActive && <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-bold">desactivado</span>}
            </span>
            <span className="text-xs text-muted-foreground">
              {scope(c)} · {validity(c)}
            </span>
            <span className="text-xs text-muted-foreground">
              {c.redemptions}
              {c.maxRedemptions ? ` de ${c.maxRedemptions}` : ""} tiendas lo canjearon
              {c.type === "DISCOUNT" ? ` · ${c.paidPayments} pagos aprobados con descuento` : ""} · creado el {formatDate(c.createdAt)}
              {c.createdBy ? ` por ${c.createdBy}` : ""}
              {c.description ? ` · ${c.description}` : ""}
            </span>
          </div>
          {canEdit && (
            <div className="flex flex-wrap gap-2">
              <CodeDialog plans={plans} today={today} code={c} />
              <CodeToggle id={c.id} isActive={c.isActive} />
              {c.deletable && (
                <ActionDialog
                  trigger="Eliminar"
                  danger
                  title={`Eliminar ${c.code}`}
                  description="Ninguna tienda lo canjeó, así que se puede eliminar por completo. Esta acción no se puede deshacer."
                  confirm="Eliminar código"
                  requireReason={false}
                  action={deleteDiscountCodeAction.bind(null, c.id)}
                />
              )}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
