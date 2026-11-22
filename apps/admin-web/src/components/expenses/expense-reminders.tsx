import { BellRing } from "lucide-react";
import { formatMoney } from "@modaflow/ui/lib/format";
import { dueText } from "@/lib/expense-dates";
import { cn } from "@modaflow/ui/lib/utils";
import type { ExpenseReminders } from "@/types/expenses";
import { CloseReminderDialog, ExpenseDialog } from "./expense-dialog";

export function ExpenseReminderList({ data }: { data: ExpenseReminders }) {
  if (data.items.length === 0) return null;
  return (
    <section aria-labelledby="expense-reminders" className="grid gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-4 shadow-sm dark:border-amber-700 dark:bg-amber-950/40">
      <h2 id="expense-reminders" className="flex items-center gap-2 text-sm font-extrabold">
        <BellRing className="size-4" aria-hidden="true" />
        Pagos por renovar ({data.items.length})
      </h2>
      <p className="text-xs text-ink-2">Vencidos o que vencen en los próximos {data.windowDays} días.</p>
      <ul className="grid gap-2">
        {data.items.map((e) => (
          <li key={e.id} className="flex flex-wrap items-center gap-3 rounded-xl border bg-card px-3 py-2">
            <div className="grid min-w-0 flex-1 gap-0.5">
              <span className="font-semibold">{e.concept}{e.provider ? ` · ${e.provider}` : ""}</span>
              <span className={cn("text-xs font-bold", e.daysLeft < 0 ? "text-destructive" : "text-amber-700 dark:text-amber-400")}>
                {dueText(e.daysLeft)} ({e.dueOn}) · último pago {formatMoney(e.amountBob)}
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
