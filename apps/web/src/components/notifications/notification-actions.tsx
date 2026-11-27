"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";

interface Props {
  unread: number;
  count: number;
  onMarkAll: () => void;
  onDeleteAll: () => void;
}

export function NotificationActions({ unread, count, onMarkAll, onDeleteAll }: Props) {
  const [confirming, setConfirming] = useState(false);
  if (count === 0) return null;

  if (confirming) {
    return (
      <span className="flex items-center gap-2 text-xs font-bold">
        <span className="text-ink-2">¿Borrar todas?</span>
        <button
          type="button"
          onClick={() => {
            setConfirming(false);
            onDeleteAll();
          }}
          className="rounded-lg bg-destructive px-2 py-1 text-white"
        >
          Sí, borrar
        </button>
        <button type="button" onClick={() => setConfirming(false)} className="rounded-lg border px-2 py-1 text-ink-2">
          No
        </button>
      </span>
    );
  }

  return (
    <span className="flex items-center gap-3 text-xs font-bold">
      {unread > 0 && (
        <button type="button" onClick={onMarkAll} className="text-primary">
          Marcar leídas
        </button>
      )}
      <button type="button" onClick={() => setConfirming(true)} className="inline-flex items-center gap-1 text-destructive">
        <Trash2 className="size-3.5" aria-hidden="true" /> Borrar todas
      </button>
    </span>
  );
}
