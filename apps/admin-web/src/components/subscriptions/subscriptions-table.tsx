import Link from "next/link";
import { formatDate, formatMoney } from "@modaflow/ui/lib/format";
import { SubscriptionBadge } from "@/components/status-badge";
import type { AdminSubscriptionRow } from "@/types/admin";

export function SubscriptionsTable({ items }: { items: AdminSubscriptionRow[] }) {
  return (
    <div className="overflow-x-auto rounded-2xl border bg-card shadow-sm">
      <table className="w-full min-w-[760px] text-sm">
        <thead className="bg-muted/60 text-left text-xs text-muted-foreground">
          <tr>
            {["Negocio", "Plan", "Estado", "Inicio", "Vence", "Precio del periodo", "Último pago", "Próxima renovación"].map((h) => (
              <th key={h} className="px-3 py-2.5 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {items.map((s) => (
            <tr key={s.id} className="hover:bg-muted/40">
              <td className="px-3 py-2.5 font-bold">
                <Link href={`/negocios/${s.tenant.id}`} className="text-primary hover:underline">
                  {s.tenant.name}
                </Link>
              </td>
              <td className="px-3 py-2.5">{s.plan.name}</td>
              <td className="px-3 py-2.5">
                <SubscriptionBadge status={s.effectiveStatus} />
              </td>
              <td className="px-3 py-2.5 whitespace-nowrap">{formatDate(s.startedAt)}</td>
              <td className="px-3 py-2.5 whitespace-nowrap">{formatDate(s.currentPeriodEnd)}</td>
              <td className="px-3 py-2.5">{s.periodPrice ? formatMoney(s.periodPrice) : "—"}</td>
              <td className="px-3 py-2.5 whitespace-nowrap">
                {s.lastPayment ? `${formatMoney(s.lastPayment.amount)} · ${formatDate(s.lastPayment.date)}` : "—"}
              </td>
              <td className="px-3 py-2.5 whitespace-nowrap">{s.nextRenewal ? formatDate(s.nextRenewal) : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
