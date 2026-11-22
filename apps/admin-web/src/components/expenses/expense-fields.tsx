"use client";

import { useState } from "react";
import { dialogField } from "@/components/action-dialog";
import { EXPENSE_BILLINGS, EXPENSE_CATEGORIES, EXPENSE_CURRENCIES, RECEIPT_ACCEPT } from "@/config/expenses";
import { todayInLaPaz } from "@/lib/expense-receipt";
import type { Expense, ExpenseBilling, ExpenseCurrency } from "@/types/expenses";

const label = "grid gap-1 text-xs font-semibold";

export function ExpenseFields({ expense, editing = Boolean(expense) }: { expense?: Partial<Expense>; editing?: boolean }) {
  const [currency, setCurrency] = useState<ExpenseCurrency>(expense?.currency ?? "BOB");
  const [billing, setBilling] = useState<ExpenseBilling>(expense?.billing ?? "ONE_TIME");
  return (
    <div className="grid max-h-[55vh] gap-3 overflow-y-auto pr-1">
      <div className="grid grid-cols-2 gap-2">
        <label className={label}>Fecha de pago<input name="spentOn" type="date" required defaultValue={expense?.spentOn ?? todayInLaPaz()} className={dialogField} /></label>
        <label className={label}>
          Categoría
          <select name="category" required defaultValue={expense?.category ?? ""} className={dialogField}>
            <option value="" disabled>Elegir…</option>
            {Object.entries(EXPENSE_CATEGORIES).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
          </select>
        </label>
      </div>
      <fieldset className="grid gap-2">
        <legend className="mb-1 text-xs font-semibold">Tipo de pago</legend>
        <div className="grid grid-cols-3 gap-2">
          {Object.entries(EXPENSE_BILLINGS).map(([value, b]) => (
            <label key={value} className="flex h-10 items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold has-[:checked]:border-primary has-[:checked]:bg-primary/10 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring">
              <input type="radio" name="billing" value={value} checked={billing === value} onChange={() => setBilling(value as ExpenseBilling)} className="sr-only" />
              {b.label}
            </label>
          ))}
        </div>
        <span className="text-xs text-muted-foreground">{EXPENSE_BILLINGS[billing].hint}</span>
        {billing === "PREPAID" && (
          <div className="grid grid-cols-2 gap-2">
            <label className={label}><span className="font-normal text-muted-foreground">Cubre desde</span><input name="serviceFrom" type="date" required defaultValue={expense?.serviceFrom ?? ""} className={dialogField} /></label>
            <label className={label}><span className="font-normal text-muted-foreground">Hasta (vence)</span><input name="dueOn" type="date" required defaultValue={expense?.dueOn ?? ""} className={dialogField} /></label>
          </div>
        )}
        {billing === "RECURRING" && (
          <label className={label}><span className="font-normal text-muted-foreground">Próximo pago</span><input name="dueOn" type="date" required defaultValue={expense?.dueOn ?? ""} className={dialogField} /></label>
        )}
      </fieldset>
      <label className={label}>Concepto<input name="concept" required minLength={2} maxLength={120} defaultValue={expense?.concept} placeholder="Ej. Servidor de noviembre" className={dialogField} /></label>
      <label className={label}>Proveedor (opcional)<input name="provider" maxLength={80} defaultValue={expense?.provider ?? ""} placeholder="Ej. Hetzner, TeamSocLo" className={dialogField} /></label>
      <div className="grid grid-cols-[1fr_6rem] gap-2">
        <label className={label}>Monto<input name="amount" inputMode="decimal" required defaultValue={expense?.amount} placeholder="0.00" className={dialogField} /></label>
        <label className={label}>
          Moneda
          <select name="currency" value={currency} onChange={(e) => setCurrency(e.target.value as ExpenseCurrency)} className={dialogField}>
            {Object.entries(EXPENSE_CURRENCIES).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
          </select>
        </label>
      </div>
      {currency === "USD" && (
        <label className={label}>
          Bs pagados por cada USD
          <input name="exchangeRate" inputMode="decimal" required defaultValue={expense?.exchangeRate ?? ""} placeholder="Ej. 6.96" className={dialogField} />
          <span className="font-normal text-muted-foreground">El tipo de cambio que pagaste de verdad. Ejemplo: $50 que te costaron Bs 100 → 2.</span>
        </label>
      )}
      <label className={label}>Nota (opcional)<textarea name="note" rows={2} maxLength={500} defaultValue={expense?.note ?? ""} className={`${dialogField} h-auto py-2`} /></label>
      <label className={label}>
        {editing && expense?.hasReceipt ? "Reemplazar comprobante (opcional)" : "Comprobante (opcional)"}
        <input name="receipt" type="file" accept={RECEIPT_ACCEPT} className="text-sm" />
        <span className="font-normal text-muted-foreground">PDF, JPG, PNG o WebP, hasta 10 MB.</span>
      </label>
    </div>
  );
}
