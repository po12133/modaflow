import { FileText } from "lucide-react";
import { formatMoney } from "@modaflow/ui/lib/format";
import { EXPENSE_CATEGORIES, repeatLabel } from "@/config/expenses";
import type { Expense } from "@/types/expenses";
import { DeleteExpenseDialog, ExpenseDialog } from "./expense-dialog";

function scheduleText(e: Expense) {
  if (e.aiProvider === "anthropic") return `Crédito Claude: US$ ${e.creditUsd} · dura hasta agotarse`;
  if (e.aiProvider === "teamsoclo") return `Paquete TeamSocLo: US$ ${e.creditUsd} de crédito · ${e.serviceFrom} → vence ${e.serviceTo}`;
  if (e.billing === "ONE_TIME") return null;
  const repeat = e.repeatMonths ? ` · ${repeatLabel(e.repeatMonths).toLowerCase()}` : "";
  if (e.billing === "POSTPAID") return `Factura: uso ${e.serviceFrom} → vence ${e.serviceTo}${repeat}`;
  const when = `Por adelantado: ${e.serviceFrom} → vence ${e.serviceTo}${repeat}`;
  return e.reminderClosedAt ? `${when} · renovado o sin recordatorio` : when;
}

function amountText(e: Expense) {
  return e.currency === "USD" ? `$${e.amount} × ${e.exchangeRate}` : null;
}

export function ExpenseList({ items }: { items: Expense[] }) {
  if (items.length === 0)
    return <p className="rounded-2xl border bg-card p-6 text-center text-sm text-muted-foreground shadow-sm">No hay gastos registrados en este periodo.</p>;
  return (
    <ul className="divide-y overflow-hidden rounded-2xl border bg-card shadow-sm">
      {items.map((e) => (
        <li key={e.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
          <div className="grid min-w-0 flex-1 gap-0.5">
            <span className="font-semibold">{e.concept}</span>
            <span className="text-xs text-muted-foreground">
              {e.spentOn} · {EXPENSE_CATEGORIES[e.category]}
              {e.provider ? ` · ${e.provider}` : ""} · por {e.createdBy}
            </span>
            {scheduleText(e) && <span className="text-xs font-semibold text-ink-2">{scheduleText(e)}</span>}
            {e.note && <span className="text-xs text-ink-2">{e.note}</span>}
          </div>
          <div className="grid text-right">
            <b className="tabular-nums">{formatMoney(e.amountBob ?? 0)}</b>
            {amountText(e) && <span className="text-xs text-muted-foreground">{amountText(e)}</span>}
          </div>
          {e.hasReceipt && (
            <a
              href={`/api/expenses/${e.id}/receipt`}
              target="_blank"
              rel="noopener noreferrer"
              className="grid size-10 place-items-center rounded-xl border text-primary"
              aria-label={`Ver comprobante de ${e.concept}`}
            >
              <FileText className="size-4" aria-hidden="true" />
            </a>
          )}
          <ExpenseDialog expense={e} />
          <DeleteExpenseDialog expense={e} />
        </li>
      ))}
    </ul>
  );
}
