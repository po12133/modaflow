"use client";

import { useState, useTransition } from "react";
import { setContactStatusAction } from "@/actions/contact";
import type { ContactStatus } from "@/types/contact";

export function ContactStatusButton({ id, status }: { id: string; status: ContactStatus }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const next: ContactStatus = status === "NEW" ? "ATTENDED" : "NEW";
  return (
    <div className="grid justify-items-end gap-1">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          start(async () => {
            setError(null);
            const res = await setContactStatusAction(id, next);
            if (!res.ok) setError(res.message);
          })
        }
        className={
          next === "ATTENDED"
            ? "h-10 rounded-xl bg-primary px-3 text-sm font-bold text-white disabled:opacity-60"
            : "h-10 rounded-xl border bg-card px-3 text-sm font-bold disabled:opacity-60"
        }
      >
        {pending ? "Guardando…" : next === "ATTENDED" ? "Marcar atendido" : "Volver a pendiente"}
      </button>
      {error && (
        <p role="alert" className="text-xs font-semibold text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
