"use client";

import { useState } from "react";
import { dialogField } from "@/components/action-dialog";
import { EXPENSE_CATEGORY_CONFIG, EXPENSE_GROUPS } from "@/config/expenses";
import { todayInLaPaz } from "@/lib/expense-receipt";
import type { Expense, ExpenseBilling, ExpenseCategory, ExpenseStatus } from "@/types/expenses";
import type { AiCreditProvider } from "@/types/consumption";
import { ExpenseAiFields } from "./expense-ai-fields";
import { ExpenseMoneyFields, ReceiptField } from "./expense-money-fields";
import { ExpenseScheduleFields } from "./expense-schedule-fields";

const label = "grid gap-1 text-xs font-semibold";
const CATEGORIES = Object.entries(EXPENSE_CATEGORY_CONFIG) as [ExpenseCategory, (typeof EXPENSE_CATEGORY_CONFIG)[ExpenseCategory]][];

export function ExpenseFields({ expense, editing = Boolean(expense) }: { expense?: Partial<Expense>; editing?: boolean }) {
  const [category, setCategory] = useState<ExpenseCategory | "">(expense?.category ?? "");
  const [billing, setBilling] = useState<ExpenseBilling>(expense?.billing ?? "ONE_TIME");
  const [status, setStatus] = useState<ExpenseStatus>(expense?.status ?? "PAID");
  const [aiProvider, setAiProvider] = useState<AiCreditProvider | null>(expense?.aiProvider ?? null);
  const isAi = category === "AI";
  const showSchedule = Boolean(category) && (!isAi || aiProvider === "teamsoclo");
  const pending = status === "PENDING";
  const allowed = category ? EXPENSE_CATEGORY_CONFIG[category].billings : [];

  function changeBilling(b: ExpenseBilling) {
    setBilling(b);
    if (!editing) setStatus(b === "POSTPAID" ? "PENDING" : "PAID");
  }

  function changeCategory(c: ExpenseCategory) {
    setCategory(c);
    const options = EXPENSE_CATEGORY_CONFIG[c].billings;
    if (!editing || !options.includes(billing)) changeBilling(options[0]);
  }

  return (
    <div className="grid max-h-[55vh] gap-3 overflow-y-auto pr-1">
      <label className={label}>
        Categoría
        <select name="category" required value={category} onChange={(e) => changeCategory(e.target.value as ExpenseCategory)} className={dialogField}>
          <option value="" disabled>
            Elegir…
          </option>
          {(Object.entries(EXPENSE_GROUPS) as [string, string][]).map(([group, groupLabel]) => (
            <optgroup key={group} label={groupLabel}>
              {CATEGORIES.filter(([, c]) => c.group === group).map(([value, c]) => (
                <option key={value} value={value}>
                  {c.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
      {isAi && <ExpenseAiFields provider={aiProvider} onProvider={setAiProvider} creditUsd={expense?.creditUsd} />}
      {showSchedule && (
        <ExpenseScheduleFields
          expense={expense}
          allowed={allowed}
          billing={billing}
          status={status}
          onBilling={changeBilling}
          onStatus={setStatus}
          lockStatus={editing}
        />
      )}
      {!category && <p className="text-xs text-muted-foreground">Elige la categoría: de ella depende el tipo de pago.</p>}
      {!pending && (
        <label className={label}>
          Fecha de pago
          <input name="spentOn" type="date" required defaultValue={expense?.spentOn ?? todayInLaPaz()} className={dialogField} />
        </label>
      )}
      <label className={label}>
        Concepto
        <input
          name="concept"
          required
          minLength={2}
          maxLength={120}
          defaultValue={expense?.concept}
          placeholder="Ej. Luz de noviembre, monitor 24″"
          className={dialogField}
        />
      </label>
      <label className={label}>
        Proveedor (opcional)
        <input name="provider" maxLength={80} defaultValue={expense?.provider ?? ""} placeholder="Ej. DELAPAZ, Tigo, Hetzner" className={dialogField} />
      </label>
      <ExpenseMoneyFields
        label={isAi ? "Monto pagado (lo que te costó de verdad)" : undefined}
        amount={(pending ? expense?.estimatedAmount : expense?.amount) ?? undefined}
        currency={expense?.currency}
        exchangeRate={expense?.exchangeRate}
        estimate={pending}
      />
      <label className={label}>
        Nota (opcional)
        <textarea name="note" rows={2} maxLength={500} defaultValue={expense?.note ?? ""} className={`${dialogField} h-auto py-2`} />
      </label>
      {!pending && <ReceiptField replacing={editing && Boolean(expense?.hasReceipt)} />}
    </div>
  );
}
