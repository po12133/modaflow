"use client";

import { useState } from "react";
import { dialogField } from "@/components/action-dialog";
import { EXPENSE_CURRENCIES, RECEIPT_ACCEPT } from "@/config/expenses";
import type { ExpenseCurrency } from "@/types/expenses";

const label = "grid gap-1 text-xs font-semibold";

interface Props {
  amount?: string;
  currency?: ExpenseCurrency;
  exchangeRate?: string | null;
  estimate?: boolean;
  label?: string;
}

export function ExpenseMoneyFields({ amount, currency: initial, exchangeRate, estimate = false, label: amountLabel = "Monto" }: Props) {
  const [currency, setCurrency] = useState<ExpenseCurrency>(initial ?? "BOB");
  return (
    <>
      <div className="grid grid-cols-[1fr_6rem] gap-2">
        <label className={label}>
          {amountLabel}
          <input name="amount" inputMode="decimal" required defaultValue={amount} placeholder="0.00" className={dialogField} />
        </label>
        <label className={label}>
          Moneda
          <select name="currency" value={currency} onChange={(e) => setCurrency(e.target.value as ExpenseCurrency)} className={dialogField}>
            {Object.entries(EXPENSE_CURRENCIES).map(([value, text]) => (
              <option key={value} value={value}>
                {text}
              </option>
            ))}
          </select>
        </label>
      </div>
      {currency === "USD" && !estimate && (
        <label className={label}>
          Bs pagados por cada USD
          <input name="exchangeRate" inputMode="decimal" required defaultValue={exchangeRate ?? ""} placeholder="Ej. 6.96" className={dialogField} />
          <span className="font-normal text-muted-foreground">El tipo de cambio que pagaste de verdad. Ejemplo: $50 que te costaron Bs 100 → 2.</span>
        </label>
      )}
    </>
  );
}

export function ReceiptField({ replacing }: { replacing: boolean }) {
  return (
    <label className={label}>
      {replacing ? "Reemplazar comprobante (opcional)" : "Comprobante (opcional)"}
      <input name="receipt" type="file" accept={RECEIPT_ACCEPT} className="text-sm" />
      <span className="font-normal text-muted-foreground">PDF, JPG, PNG o WebP, hasta 10 MB.</span>
    </label>
  );
}
