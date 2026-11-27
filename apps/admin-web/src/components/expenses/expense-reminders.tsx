import { BellRing, ReceiptText } from "lucide-react";
import { formatMoney } from "@modaflow/ui/lib/format";
import { cn } from "@modaflow/ui/lib/utils";
import { repeatLabel } from "@/config/expenses";
import { dueText } from "@/lib/expense-dates";
import type { ExpenseReminder, ExpenseReminders } from "@/types/expenses";
import { CloseReminderDialog, DeleteExpenseDialog, ExpenseDialog, PayBillDialog } from "./expense-dialog";

const box = "grid gap-2 rounded-2xl border p-4 shadow-sm";
const tone = (e: ExpenseReminder) => (e.daysLeft < 0 ? "text-destructive" : e.notify ? "text-amber-700 dark:text-amber-400" : "text-ink-2");

function estimate(e: ExpenseReminder) {
  return e.currency === "USD" ? `$${e.estimatedAmount}` : formatMoney(e.estimatedAmount ?? 0);
}

export function ExpenseRenewals({ data }: { data: ExpenseReminders }) {
  if (data.renewals.length === 0) return null;
  return (
    <section aria-labelledby="expense-renewals" className={cn(box, "border-amber-300 bg-amber-50 dark:border-amber-700 dark:bg-amber-950/40")}>
      <h2 id="expense-renewals" className="flex items-center gap-2 text-sm font-extrabold">
        <BellRing className="size-4" aria-hidden="true" />
        Prepagos por renovar ({data.renewals.length})
      </h2>
      <p className="text-xs text-ink-2">Vencidos o dentro del aviso que elegiste para cada uno.</p>
      <ul className="grid gap-2">
        {data.renewals.map((e) => (
          <li key={e.id} className="flex flex-wrap items-center gap-3 rounded-xl border bg-card px-3 py-2">
            <div className="grid min-w-0 flex-1 gap-0.5">
              <span className="font-semibold">
                {e.concept}
                {e.provider ? ` · ${e.provider}` : ""}
              </span>
              <span className={cn("text-xs font-bold", tone(e))}>
                {dueText(e.daysLeft)} ({e.serviceTo}) · último pago {formatMoney(e.amountBob ?? 0)}
              </span>
            </div>
            <ExpenseDialog renews={e} />
            <CloseReminderDialog expense={e} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function PendingBills({ data }: { data: ExpenseReminders }) {
  if (data.bills.length === 0) return null;
  return (
    <section aria-labelledby="pending-bills" className={cn(box, "bg-card")}>
      <h2 id="pending-bills" className="flex items-center gap-2 text-sm font-extrabold">
        <ReceiptText className="size-4" aria-hidden="true" />
        Por pagar ({data.bills.length})
      </h2>
      <p className="text-xs text-ink-2">Facturas postpago pendientes. No cuentan en los gastos hasta que las marques como pagadas.</p>
      <ul className="grid gap-2">
        {data.bills.map((e) => (
          <li key={e.id} className="flex flex-wrap items-center gap-3 rounded-xl border px-3 py-2">
            <div className="grid min-w-0 flex-1 gap-0.5">
              <span className="font-semibold">
                {e.concept}
                {e.provider ? ` · ${e.provider}` : ""}
              </span>
              <span className="text-xs text-muted-foreground">
                Uso desde {e.serviceFrom} · {estimate(e)}
                {e.repeatMonths ? ` · ${repeatLabel(e.repeatMonths).toLowerCase()}` : ""}
              </span>
              <span className={cn("text-xs font-bold", tone(e))}>
                {dueText(e.daysLeft)} ({e.dueOn})
              </span>
            </div>
            <PayBillDialog expense={e} />
            <ExpenseDialog expense={e} />
            <DeleteExpenseDialog expense={e} />
          </li>
        ))}
      </ul>
    </section>
  );
}
