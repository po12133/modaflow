import { KpiCard } from "@modaflow/ui/components/kpi-card";
import { formatMoney } from "@modaflow/ui/lib/format";
import { EXPENSE_CATEGORIES, EXPENSE_GROUPS } from "@/config/expenses";
import type { ExpenseSummary } from "@/types/expenses";

export function ExpenseSummaryCards({ s }: { s: ExpenseSummary }) {
  const loss = Number(s.profit) < 0;
  return (
    <div className="grid gap-3">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <KpiCard label="Ingresos" value={formatMoney(s.revenue)} hint={`${s.approvedPayments} pagos aprobados`} />
        <KpiCard label="Gastos" value={formatMoney(s.expenses)} hint="Registrados en el periodo" />
        <KpiCard label={loss ? "Pérdida" : "Ganancia"} value={formatMoney(s.profit)} tone="primary" hint="Ingresos − gastos" />
        <KpiCard label="Margen" value={s.marginPercent === null ? "—" : `${s.marginPercent}%`} hint="Ganancia sobre ingresos" />
      </div>
      {s.byCategory.length > 0 && (
        <div className="grid grid-cols-2 gap-3">
          {s.byGroup.map((g) => (
            <KpiCard
              key={g.group}
              label={`Gastos de ${EXPENSE_GROUPS[g.group].toLowerCase()}`}
              value={formatMoney(g.amount)}
              hint={`${g.sharePercent}% de los gastos`}
            />
          ))}
        </div>
      )}
      {s.byCategory.length > 0 && (
        <ul className="grid gap-2 rounded-2xl border bg-card p-4 shadow-sm">
          {s.byCategory.map((c) => (
            <li key={c.category} className="grid gap-1">
              <div className="flex justify-between gap-2 text-sm">
                <span className="font-semibold">
                  {EXPENSE_CATEGORIES[c.category]} <span className="font-normal text-muted-foreground">· {c.count}</span>
                </span>
                <span className="tabular-nums">
                  {formatMoney(c.amount)} <span className="text-muted-foreground">({c.sharePercent}%)</span>
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary" style={{ width: `${c.sharePercent}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
