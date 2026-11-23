"use client";

import { useState } from "react";
import { dialogField } from "@/components/action-dialog";
import { EXPENSE_CATEGORIES } from "@/config/expenses";
import { todayInLaPaz } from "@/lib/expense-receipt";
import type { Expense, ExpenseBilling, ExpenseStatus } from "@/types/expenses";
import { ExpenseMoneyFields, ReceiptField } from "./expense-money-fields";
import { ExpenseScheduleFields } from "./expense-schedule-fields";

const label = "grid gap-1 text-xs font-semibold";

export function ExpenseFields({ expense, editing = Boolean(expense) }: { expense?: Partial<Expense>; editing?: boolean }) {
  const [billing, setBilling] = useState<ExpenseBilling>(expense?.billing ?? "ONE_TIME");
  const [status, setStatus] = useState<ExpenseStatus>(expense?.status ?? "PAID");
  const pending = status === "PENDING";

  function changeBilling(b: ExpenseBilling) {
    setBilling(b);
    if (b !== "POSTPAID") setStatus("PAID");
  }

  return (
    <div className="grid max-h-[55vh] gap-3 overflow-y-auto pr-1">
      <ExpenseScheduleFields expense={expense} billing={billing} status={status} onBilling={changeBilling} onStatus={setStatus} lockStatus={editing} />
      <div className="grid grid-cols-2 gap-2">
        {!pending && <label className={label}>Fecha de pago<input name="spentOn" type="date" required defaultValue={expense?.spentOn ?? todayInLaPaz()} className={dialogField} /></label>}
        <label className={label}>
          Categoría
          <select name="category" required defaultValue={expense?.category ?? ""} className={dialogField}>
            <option value="" disabled>Elegir…</option>
            {Object.entries(EXPENSE_CATEGORIES).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
          </select>
        </label>
      </div>
      <label className={label}>Concepto<input name="concept" required minLength={2} maxLength={120} defaultValue={expense?.concept} placeholder="Ej. Servidor de noviembre" className={dialogField} /></label>
      <label className={label}>Proveedor (opcional)<input name="provider" maxLength={80} defaultValue={expense?.provider ?? ""} placeholder="Ej. Hetzner, TeamSocLo" className={dialogField} /></label>
      <ExpenseMoneyFields
        amount={(pending ? expense?.estimatedAmount : expense?.amount) ?? undefined}
        currency={expense?.currency}
        exchangeRate={expense?.exchangeRate}
        estimate={pending}
      />
      <label className={label}>Nota (opcional)<textarea name="note" rows={2} maxLength={500} defaultValue={expense?.note ?? ""} className={`${dialogField} h-auto py-2`} /></label>
      {!pending && <ReceiptField replacing={editing && Boolean(expense?.hasReceipt)} />}
    </div>
  );
}
