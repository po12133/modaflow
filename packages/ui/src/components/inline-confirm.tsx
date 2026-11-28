"use client";

import { LoaderCircle } from "lucide-react";
import { useState, type ReactNode } from "react";
import { cn } from "../lib/utils";

interface InlineConfirmProps {
  /** Content of the first button (icon + label). */
  trigger: ReactNode;
  question: string;
  confirmLabel: string;
  onConfirm: () => void;
  pending?: boolean;
  disabled?: boolean;
  danger?: boolean;
  triggerClassName?: string;
}

/** Two-step confirmation shown in place: no browser dialogs. */
export function InlineConfirm({ trigger, question, confirmLabel, onConfirm, pending, disabled, danger = true, triggerClassName }: InlineConfirmProps) {
  const [asking, setAsking] = useState(false);

  if (!asking && !pending) {
    return (
      <button type="button" onClick={() => setAsking(true)} disabled={disabled} className={triggerClassName}>
        {trigger}
      </button>
    );
  }

  return (
    <span role="group" aria-label={question} className="inline-flex flex-wrap items-center justify-end gap-x-2 gap-y-1 text-xs">
      <span className="text-muted-foreground">{question}</span>
      <button
        type="button"
        onClick={() => {
          setAsking(false);
          onConfirm();
        }}
        disabled={pending}
        className={cn("inline-flex items-center gap-1 font-bold underline-offset-2 hover:underline", danger ? "text-destructive" : "text-primary")}
      >
        {pending && <LoaderCircle className="size-3 animate-spin" aria-hidden="true" />}
        {confirmLabel}
      </button>
      {!pending && (
        <button type="button" onClick={() => setAsking(false)} className="font-semibold text-ink-2 underline-offset-2 hover:underline">
          Cancelar
        </button>
      )}
    </span>
  );
}
