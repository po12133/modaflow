"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { cn } from "@modaflow/ui/lib/utils";

const RESET_MS = 2000;

export function CopyButton({ value, label, className }: { value: string; label: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), RESET_MS);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? "Copiado" : label}
      title={copied ? "Copiado" : label}
      className={cn(
        "inline-flex h-8 items-center gap-1 rounded-lg border bg-white px-2 text-xs font-bold",
        copied ? "border-success/40 text-success-foreground" : "text-primary",
        className,
      )}
    >
      {copied ? <Check className="size-3.5" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
      {copied ? "Copiado" : "Copiar"}
    </button>
  );
}
