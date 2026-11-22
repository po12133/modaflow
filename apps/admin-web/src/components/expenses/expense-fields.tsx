"use client";

import { useState } from "react";
import { dialogField } from "@/components/action-dialog";
import { EXPENSE_CATEGORIES, EXPENSE_CURRENCIES, RECEIPT_ACCEPT } from "@/config/expenses";
import { todayInLaPaz } from "@/lib/expense-receipt";
import type { Expense, ExpenseCurrency } from "@/types/expenses";

const label = "grid gap-1 text-xs font-semibold";

export function ExpenseFields({ expense }: { expense?: Expense }) {
  const [currency, setCurrency] = useState<ExpenseCurrency>(expense?.currency ?? "BOB");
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
      <fieldset className="grid gap-1">
        <legend className="text-xs font-semibold">Periodo del servicio (opcional, para prepagos)</legend>
        <div className="grid grid-cols-2 gap-2">
          <label className={label}><span className="font-normal text-muted-foreground">Desde</span><input name="serviceFrom" type="date" defaultValue={expense?.serviceFrom ?? ""} className={dialogField} /></label>
          <label className={label}><span className="font-normal text-muted-foreground">Hasta</span><input name="serviceTo" type="date" defaultValue={expense?.serviceTo ?? ""} className={dialogField} /></label>
        </div>
        <span className="text-xs text-muted-foreground">Solo informativo: el gasto cuenta entero en la fecha de pago.</span>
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
        {expense?.hasReceipt ? "Reemplazar comprobante (opcional)" : "Comprobante (opcional)"}
        <input name="receipt" type="file" accept={RECEIPT_ACCEPT} className="text-sm" />
        <span className="font-normal text-muted-foreground">PDF, JPG, PNG o WebP, hasta 10 MB.</span>
      </label>
    </div>
  );
}
