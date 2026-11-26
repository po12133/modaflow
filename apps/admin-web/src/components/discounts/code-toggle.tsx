"use client";

import { useState, useTransition } from "react";
import { setCodeActiveAction } from "@/actions/discounts";

export function CodeToggle({ id, isActive }: { id: string; isActive: boolean }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  function toggle() {
    start(async () => {
      const res = await setCodeActiveAction(id, !isActive);
      setError(res.ok ? null : res.message);
    });
  }
  return (
    <span className="grid gap-1">
      <button type="button" disabled={pending} onClick={toggle} className="h-9 rounded-xl border bg-card px-3 text-xs font-bold disabled:opacity-60">
        {pending ? "Guardando…" : isActive ? "Desactivar" : "Activar"}
      </button>
      {error && (
        <span role="alert" className="text-xs text-destructive">
          {error}
        </span>
      )}
    </span>
  );
}
