"use client";

import { useState, useTransition } from "react";
import { cn } from "@modaflow/ui/lib/utils";
import { setQrExpiryAction } from "@/actions/qr-expiry";
import type { QrTarget } from "@/config/payment-qrs";
import { daysBetween, dueText } from "@/lib/expense-dates";
import { todayInLaPaz } from "@/lib/expense-receipt";

const QR_WARNING_DAYS = 7;

function status(expiresOn: string | null): { text: string; tone: string } {
  if (!expiresOn) return { text: "Sin fecha de vencimiento: indícala para que te avisemos.", tone: "text-amber-700 dark:text-amber-400" };
  const days = daysBetween(todayInLaPaz(), expiresOn);
  if (days < 0) return { text: `${dueText(days)}: ya no se muestra a los suscriptores.`, tone: "text-destructive" };
  return { text: `${dueText(days)} (${expiresOn}).`, tone: days <= QR_WARNING_DAYS ? "text-amber-700 dark:text-amber-400" : "text-muted-foreground" };
}

export function QrExpiry({ target, expiresOn, disabled }: { target: QrTarget; expiresOn: string | null; disabled: boolean }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const s = status(expiresOn);
  return (
    <form
      action={(form) =>
        start(async () => {
          setError(null);
          const res = await setQrExpiryAction(target, form);
          if (!res.ok) setError(res.message);
        })
      }
      className="grid gap-1"
    >
      <p className={cn("text-xs font-bold", s.tone)}>{s.text}</p>
      <div className="flex flex-wrap items-end gap-2">
        <label className="grid gap-1 text-xs font-semibold">
          Vence el
          <input
            name="expiresOn"
            type="date"
            min="2000-01-01"
            max="2099-12-31"
            defaultValue={expiresOn ?? ""}
            disabled={disabled || pending}
            className="h-10 rounded-xl border border-input bg-card px-3 text-sm"
          />
        </label>
        <button type="submit" disabled={disabled || pending} className="h-10 rounded-xl border bg-card px-3 text-sm font-bold disabled:opacity-60">
          {pending ? "Guardando…" : "Guardar fecha"}
        </button>
      </div>
      {error && (
        <p role="alert" className="text-sm font-semibold text-destructive">
          {error}
        </p>
      )}
    </form>
  );
}
