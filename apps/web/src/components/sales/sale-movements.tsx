import { formatDateTime, variantLabel } from "@modaflow/ui/lib/format";
import { MOVEMENT_LABELS } from "@/components/inventory/movement-list";
import type { SaleDetail } from "@/types";

export function SaleCancellationNotice({ cancellation }: { cancellation: NonNullable<SaleDetail["cancellation"]> }) {
  return (
    <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-4 text-sm">
      <p className="font-bold text-destructive">
        Anulada el {formatDateTime(cancellation.createdAt)} por {cancellation.user}
      </p>
      <p className="mt-1">Motivo: {cancellation.reason}</p>
      {cancellation.notes && <p className="text-muted-foreground">{cancellation.notes}</p>}
      <p className="mt-1 text-muted-foreground">
        Se devolvieron {cancellation.restockedUnits} prendas al inventario. La devolución de dinero se gestiona por separado.
      </p>
    </div>
  );
}

export function SaleMovements({ movements }: { movements: SaleDetail["movements"] }) {
  return (
    <section aria-labelledby="mov-title" className="grid gap-2">
      <h2 id="mov-title" className="font-extrabold">
        Movimientos de inventario
      </h2>
      <ul className="divide-y overflow-hidden rounded-2xl border bg-card text-sm shadow-sm">
        {movements.map((m) => (
          <li key={m.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
            <div className="min-w-0">
              <p className="font-semibold">
                {MOVEMENT_LABELS[m.type]} · {m.product.name}
              </p>
              <p className="text-xs text-muted-foreground">
                {variantLabel(m.variant)} · {formatDateTime(m.createdAt)} · {m.user}
              </p>
            </div>
            <span className="text-xs whitespace-nowrap text-muted-foreground">
              {m.stockBefore} → <b className="text-foreground">{m.stockAfter}</b>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
