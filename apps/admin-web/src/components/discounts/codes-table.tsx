import { formatDate } from "@modaflow/ui/lib/format";
import { cn } from "@modaflow/ui/lib/utils";
import type { DiscountCodeRow } from "@/types/discounts";
import { CodeToggle } from "./code-toggle";

function validity(c: DiscountCodeRow) {
  if (c.startsOn && c.endsOn) return `del ${c.startsOn} al ${c.endsOn}`;
  if (c.endsOn) return `hasta el ${c.endsOn}`;
  if (c.startsOn) return `desde el ${c.startsOn}`;
  return "sin fecha límite";
}

const payments = (n: number | null) => (n ? `${n} ${n === 1 ? "pago" : "pagos"}` : "todos los pagos");

export function CodesTable({ codes, canEdit }: { codes: DiscountCodeRow[]; canEdit: boolean }) {
  if (codes.length === 0) return <p className="text-sm text-muted-foreground">Todavía no hay códigos de descuento.</p>;
  return (
    <ul className="grid gap-2">
      {codes.map((c) => (
        <li key={c.id} className={cn("flex flex-wrap items-center gap-3 rounded-xl border px-3 py-2", !c.isActive && "opacity-60")}>
          <div className="grid min-w-0 flex-1 gap-0.5">
            <span className="flex flex-wrap items-baseline gap-2">
              <b className="font-mono">{c.code}</b>
              <span className="text-sm font-bold text-primary">−{c.terms}</span>
              {!c.isActive && <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-bold">desactivado</span>}
            </span>
            <span className="text-xs text-muted-foreground">
              {payments(c.maxPayments)} · {c.planName ?? "cualquier plan"} · {validity(c)}
            </span>
            <span className="text-xs text-muted-foreground">
              {c.redemptions}
              {c.maxRedemptions ? ` de ${c.maxRedemptions}` : ""} tiendas lo canjearon · {c.paidPayments} pagos aprobados con descuento · creado el{" "}
              {formatDate(c.createdAt)}
              {c.createdBy ? ` por ${c.createdBy}` : ""}
              {c.description ? ` · ${c.description}` : ""}
            </span>
          </div>
          {canEdit && <CodeToggle id={c.id} isActive={c.isActive} />}
        </li>
      ))}
    </ul>
  );
}
