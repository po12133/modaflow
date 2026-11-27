import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PeriodPicker } from "@modaflow/ui/components/period-picker";
import { ExpenseDialog } from "@/components/expenses/expense-dialog";
import { ExpenseList } from "@/components/expenses/expense-list";
import { ExpenseRenewals, PendingBills } from "@/components/expenses/expense-reminders";
import { ExpenseSummaryCards } from "@/components/expenses/expense-summary";
import { ADMIN_PERIODS } from "@/config/admin";
import { getMe } from "@/lib/dal";
import { periodQuery } from "@/lib/period-query";
import { getExpenseReminders, getExpenses } from "@/services/expenses";

import { CommissionsPanel } from "@/components/commissions/commissions-panel";
import { getCommissions } from "@/services/commissions";

export const metadata: Metadata = { title: "Gastos" };

export const instant = false;

export default async function ExpensesPage({ searchParams }: PageProps<"/gastos">) {
  const me = await getMe();
  if (me?.role !== "SUPERADMIN") redirect("/");
  const [data, reminders, commissions] = await Promise.all([getExpenses(periodQuery(await searchParams)), getExpenseReminders(), getCommissions()]);
  return (
    <div className="grid gap-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Gastos y ganancia</h1>
          <p className="text-sm font-semibold text-ink-2">
            {data.period.label} · {data.period.from} a {data.period.to}
          </p>
        </div>
        <ExpenseDialog />
      </header>
      <ExpenseRenewals data={reminders} />
      <PendingBills data={reminders} />
      <CommissionsPanel data={commissions} />
      <PeriodPicker period={data.period.key} from={data.period.from} to={data.period.to} options={ADMIN_PERIODS} />
      <ExpenseSummaryCards s={data.summary} />
      <ExpenseList items={data.items} />
      <p className="text-xs text-muted-foreground">
        Ingresos: pagos de suscripción aprobados en el periodo (por fecha de aprobación). Gastos: los pagados, por fecha de pago (un prepago cuenta entero el
        día que se pagó; las facturas pendientes no cuentan hasta pagarse); los pagados en USD se suman en Bs con el tipo de cambio que indicaste.
      </p>
    </div>
  );
}
