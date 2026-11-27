"use client";

import { useState } from "react";
import { dialogField } from "@/components/action-dialog";
import { DEFAULT_REMIND_DAYS, EXPENSE_REMIND_DAYS, EXPENSE_REPEATS } from "@/config/expenses";
import type { Expense } from "@/types/expenses";

const row = "grid grid-cols-[1fr_10rem] items-center gap-2";
const check = "flex min-h-10 items-center gap-2 text-sm font-semibold";

function Toggle({ name, label, checked, onChange }: { name: string; label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className={check}>
      <input type="checkbox" name={name} checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-4 accent-primary" />
      {label}
    </label>
  );
}

export function ExpenseRepeatRemind({ expense }: { expense?: Partial<Expense> }) {
  const editing = Boolean(expense?.billing && expense.billing !== "ONE_TIME");
  const [recurring, setRecurring] = useState(editing ? Boolean(expense?.repeatMonths) : true);
  const [remind, setRemind] = useState(editing ? Boolean(expense?.remindDays) : true);
  return (
    <div className="grid gap-1 rounded-xl border p-3">
      <div className={row}>
        <Toggle name="recurring" label="Gasto recurrente" checked={recurring} onChange={setRecurring} />
        {recurring && (
          <select name="repeatMonths" aria-label="Cada cuánto se repite" defaultValue={String(expense?.repeatMonths ?? 1)} className={dialogField}>
            {EXPENSE_REPEATS.map(([value, text]) => (
              <option key={value} value={value}>
                {text}
              </option>
            ))}
          </select>
        )}
      </div>
      <div className={row}>
        <Toggle name="remind" label="Notificar antes del vencimiento" checked={remind} onChange={setRemind} />
        {remind && (
          <select
            name="remindDays"
            aria-label="Con cuánta anticipación avisar"
            defaultValue={String(expense?.remindDays ?? DEFAULT_REMIND_DAYS)}
            className={dialogField}
          >
            {EXPENSE_REMIND_DAYS.map(([value, text]) => (
              <option key={value} value={value}>
                {text}
              </option>
            ))}
          </select>
        )}
      </div>
      {!recurring && <input type="hidden" name="repeatMonths" value="" />}
      {!remind && <input type="hidden" name="remindDays" value="" />}
    </div>
  );
}
