"use client";

import { useState, useTransition } from "react";
import { changePaymentMethodAction } from "@/actions/subscription";
import { METHOD_LABELS } from "@modaflow/ui/config/billing";
import type { PlatformMethod } from "@modaflow/ui/types/billing";
import { cn } from "@modaflow/ui/lib/utils";

export function PaymentMethodSwitch({ id, current, methods }: { id: string; current: PlatformMethod | null; methods: PlatformMethod[] }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  if (methods.length < 2) return null;

  function choose(method: PlatformMethod) {
    if (method === current) return;
    setError(null);
    start(async () => {
      const res = await changePaymentMethodAction(id, method);
      if (!res.ok) setError(res.message);
    });
  }

  return (
    <div className="grid gap-1.5">
      <div role="radiogroup" aria-label="Método de pago" className="flex flex-wrap gap-2">
        {methods.map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={m === current}
            disabled={pending}
            onClick={() => choose(m)}
            className={cn(
              "h-10 rounded-xl border px-4 text-sm font-bold disabled:opacity-60",
              m === current ? "border-primary bg-primary text-white" : "bg-card text-ink-2 hover:bg-muted",
            )}
          >
            {METHOD_LABELS[m]}
          </button>
        ))}
      </div>
      {error && (
        <p role="alert" className="text-xs font-semibold text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
