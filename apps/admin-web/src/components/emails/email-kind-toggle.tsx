"use client";

import { useState, useTransition } from "react";
import { toggleEmailKindAction } from "@/actions/emails";

export function EmailKindToggle({ kind, enabled, required, disabled }: { kind: string; enabled: boolean; required: boolean; disabled: boolean }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  if (required) return <span className="text-xs font-semibold text-muted-foreground">Siempre activo</span>;
  return (
    <span className="grid justify-items-end gap-0.5">
      <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold">
        <input
          type="checkbox"
          checked={enabled}
          disabled={disabled || pending}
          onChange={(e) =>
            start(async () => {
              setError(null);
              const res = await toggleEmailKindAction(kind, e.target.checked);
              if (!res.ok) setError(res.message);
            })
          }
          className="size-4 accent-primary"
        />
        {pending ? "Guardando…" : enabled ? "Activo" : "Desactivado"}
      </label>
      {error && (
        <span role="alert" className="text-xs font-semibold text-destructive">
          {error}
        </span>
      )}
    </span>
  );
}
