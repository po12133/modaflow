"use client";

import { X } from "lucide-react";
import { useState, useTransition } from "react";
import { InlineConfirm } from "@modaflow/ui/components/inline-confirm";
import { removeDiscountAction } from "@/actions/subscription";

export function RemoveDiscountButton({ id }: { id: string }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  function remove() {
    setError(null);
    start(async () => {
      const res = await removeDiscountAction(id);
      if (!res.ok) setError(res.message);
    });
  }
  return (
    <span className="ml-auto grid justify-items-end gap-1">
      <InlineConfirm
        trigger={
          <>
            <X className="size-3.5" aria-hidden="true" /> Quitar
          </>
        }
        question="¿Quitar el código?"
        confirmLabel="Sí, quitar"
        onConfirm={remove}
        pending={pending}
        triggerClassName="inline-flex h-8 items-center gap-1 rounded-lg border bg-card px-2 text-xs font-bold text-destructive"
      />
      {error && (
        <span role="alert" className="text-xs font-semibold text-destructive">
          {error}
        </span>
      )}
    </span>
  );
}
