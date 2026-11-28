"use client";

import { formatMoney } from "@modaflow/ui/lib/format";
import type { PlanDiscountOptions } from "@modaflow/ui/types/billing";

interface Props {
  discounts: PlanDiscountOptions;
  value: string;
  onChange: (key: string) => void;
  disabled?: boolean;
}

export function DiscountPicker({ discounts, value, onChange, disabled }: Props) {
  if (discounts.options.length === 0) return null;
  return (
    <label className="grid gap-1 text-xs font-semibold text-muted-foreground">
      Descuento
      <select
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 rounded-xl border bg-card px-2 text-sm font-semibold text-foreground"
      >
        {discounts.options.map((o) => (
          <option key={o.key} value={o.key}>
            {o.label} (−{o.terms}) · {formatMoney(o.amount)}
          </option>
        ))}
        <option value="none">Sin descuento · {formatMoney(discounts.listAmount)}</option>
      </select>
    </label>
  );
}
