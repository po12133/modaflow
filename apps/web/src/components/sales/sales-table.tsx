import Link from "next/link";
import { formatDateTime, formatMoney, PAYMENT_LABELS } from "@modaflow/ui/lib/format";
import type { SaleListItem } from "@/types";
import { SaleStatusBadge } from "./sale-status-badge";

const HEADERS: [string, string][] = [
  ["N.º", "px-4 py-3"],
  ["Fecha", "px-3 py-3"],
  ["Prendas", "px-3 py-3"],
  ["Atendió", "px-3 py-3"],
  ["Pago", "px-3 py-3"],
  ["Total", "px-3 py-3 text-right"],
  ["Estado", "px-3 py-3"],
];

export function SalesTable({ items }: { items: SaleListItem[] }) {
  return (
    <div className="hidden overflow-hidden rounded-2xl border bg-card shadow-sm lg:block">
      <table className="w-full text-sm">
        <caption className="sr-only">Ventas</caption>
        <thead className="bg-background text-left text-xs font-extrabold tracking-wide text-muted-foreground uppercase">
          <tr>
            {HEADERS.map(([label, cls]) => (
              <th key={label} scope="col" className={cls}>
                {label}
              </th>
            ))}
            <th scope="col" className="px-4 py-3 text-right">
              <span className="sr-only">Acciones</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((s) => (
            <tr key={s.id} className="border-t">
              <td className="px-4 py-3 font-extrabold">{s.number}</td>
              <td className="px-3 py-3 whitespace-nowrap text-muted-foreground">{formatDateTime(s.createdAt)}</td>
              <td className="max-w-xs px-3 py-3">
                <span className="line-clamp-2">{s.preview.join(", ")}</span>
                <span className="text-xs text-muted-foreground">{s.unitCount} u.</span>
              </td>
              <td className="px-3 py-3">{s.seller}</td>
              <td className="px-3 py-3">{PAYMENT_LABELS[s.paymentMethod]}</td>
              <td className={s.status === "CANCELED" ? "px-3 py-3 text-right text-muted-foreground line-through" : "px-3 py-3 text-right font-bold"}>
                {formatMoney(s.total)}
              </td>
              <td className="px-3 py-3">
                <SaleStatusBadge status={s.status} />
              </td>
              <td className="px-4 py-3 text-right whitespace-nowrap">
                <Link href={`/dashboard/ventas/${s.id}`} className="font-semibold text-primary">
                  Ver
                </Link>
                <Link href={`/dashboard/ventas/${s.id}/boleta`} className="ml-3 font-semibold text-primary">
                  Boleta
                </Link>
                <a href={`/api/sales/${s.id}/receipt-pdf?download=1`} className="ml-3 font-semibold text-primary">
                  PDF
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
