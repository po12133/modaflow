"use client";

import { useState, useTransition } from "react";
import { InlineConfirm } from "@modaflow/ui/components/inline-confirm";
import { cancelPaymentAction } from "@/actions/subscription";

export function CancelPaymentButton({ id }: { id: string }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  function cancel() {
    setError(null);
    start(async () => {
      const res = await cancelPaymentAction(id);
      if (!res.ok) setError(res.message);
    });
  }
  return (
    <span className="grid justify-items-start gap-1">
      <InlineConfirm
        trigger="Cancelar pago en revisión"
        question="¿Cancelar este pago? Los pagos realizados no se devuelven."
        confirmLabel="Sí, cancelar"
        onConfirm={cancel}
        pending={pending}
        triggerClassName="text-sm font-bold text-[#7a4f00] underline"
      />
      {error && (
        <span role="alert" className="text-xs font-semibold text-destructive">
          {error}
        </span>
      )}
    </span>
  );
}
