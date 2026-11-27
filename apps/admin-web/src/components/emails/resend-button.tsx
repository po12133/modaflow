"use client";

import { useState, useTransition } from "react";
import { resendEmailAction } from "@/actions/emails";
import { EMAIL_STATUS } from "@/config/emails";
import type { EmailLogStatus } from "@/types/emails";

export function ResendButton({ id }: { id: string }) {
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);
  const [pending, start] = useTransition();
  return (
    <span className="inline-grid gap-1">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          start(async () => {
            setMessage(null);
            const res = await resendEmailAction(id);
            if (!res.ok) setMessage({ text: res.message, error: true });
            else
              setMessage({ text: `Reenvío: ${EMAIL_STATUS[res.data.status as EmailLogStatus]?.label ?? res.data.status}`, error: res.data.status !== "SENT" });
          })
        }
        className="h-9 rounded-xl border bg-card px-3 text-sm font-bold disabled:opacity-60"
      >
        {pending ? "Reenviando…" : "Reenviar"}
      </button>
      {message && (
        <span role="status" className={message.error ? "text-xs font-semibold text-destructive" : "text-xs font-semibold text-success-foreground"}>
          {message.text}
        </span>
      )}
    </span>
  );
}
