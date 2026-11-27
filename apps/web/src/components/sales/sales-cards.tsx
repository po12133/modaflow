import Link from "next/link";
import { formatDateTime, formatMoney, PAYMENT_LABELS } from "@modaflow/ui/lib/format";
import type { SaleListItem } from "@/types";
import { SaleStatusBadge } from "./sale-status-badge";

export function SalesCards({ items }: { items: SaleListItem[] }) {
  return (
    <ul className="grid gap-2 lg:hidden">
      {items.map((s) => (
        <li key={s.id}>
          <Link href={`/dashboard/ventas/${s.id}`} className="block rounded-2xl border bg-card p-3.5 shadow-sm active:scale-[0.99]">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-extrabold">{s.number}</p>
                <p className="text-xs text-muted-foreground">{formatDateTime(s.createdAt)}</p>
              </div>
              <div className="text-right">
                <p className={s.status === "CANCELED" ? "font-extrabold text-muted-foreground line-through" : "text-lg font-extrabold"}>
                  {formatMoney(s.total)}
                </p>
                <SaleStatusBadge status={s.status} />
              </div>
            </div>
            <p className="mt-1.5 truncate text-sm text-ink-2">{s.preview.join(", ")}</p>
            <p className="text-xs text-muted-foreground">
              {s.unitCount} {s.unitCount === 1 ? "prenda" : "prendas"} · {PAYMENT_LABELS[s.paymentMethod]} · {s.seller}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
