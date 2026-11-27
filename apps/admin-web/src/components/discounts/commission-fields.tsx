"use client";

import { useState } from "react";
import { dialogField } from "@/components/action-dialog";

export function CommissionFields({ percent, payee }: { percent?: number | null; payee?: string | null }) {
  const [enabled, setEnabled] = useState(Boolean(percent));
  return (
    <fieldset className="grid gap-2 rounded-xl border p-3">
      <label className="flex items-center gap-2 text-sm font-semibold">
        <input type="checkbox" name="commissionEnabled" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} className="size-4 accent-primary" />
        Pagar comisión a quien promociona el código
      </label>
      {enabled && (
        <div className="grid grid-cols-[110px_1fr] gap-2">
          <label className="grid gap-1 text-sm font-semibold">
            Comisión (%)
            <input name="commissionPercent" type="number" min={1} max={100} required defaultValue={percent ?? 10} className={dialogField} />
          </label>
          <label className="grid gap-1 text-sm font-semibold">
            Para
            <input name="commissionPayee" required minLength={2} maxLength={120} defaultValue={payee ?? ""} placeholder="@ana.moda" className={dialogField} />
          </label>
        </div>
      )}
      <p className="text-xs text-muted-foreground">
        Por cada pago aprobado con este código se registra una comisión pendiente sobre el monto pagado. Las pagas juntas desde Gastos.
      </p>
    </fieldset>
  );
}
