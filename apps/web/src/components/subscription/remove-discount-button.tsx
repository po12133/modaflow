"use client";

import { X } from "lucide-react";
import { useState, useTransition } from "react";
import { removeDiscountAction } from "@/actions/subscription";

export function RemoveDiscountButton({ id, label }: { id: string; label: string }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  function remove() {
    if (!window.confirm(`¿Quitar ${label}? Podrás volver a aplicarlo mientras siga vigente.`)) return;
    setError(null);
    start(async () => {
      const res = await removeDiscountAction(id);
      if (!res.ok) setError(res.message);
    });
  }
  return (
    <span className="grid justify-items-end gap-1">
      <button
        type="button"
        onClick={remove}
        disabled={pending}
        className="inline-flex h-8 items-center gap-1 rounded-lg border bg-card px-2 text-xs font-bold text-destructive disabled:opacity-60"
      >
        <X className="size-3.5" aria-hidden="true" /> {pending ? "Quitando…" : "Quitar"}
      </button>
      {error && (
        <span role="alert" className="text-xs font-semibold text-destructive">
          {error}
        </span>
      )}
    </span>
  );
}
