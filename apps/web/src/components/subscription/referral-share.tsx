"use client";

import { Check, Copy, Share2 } from "lucide-react";
import { useState } from "react";

export function ReferralShare({ code, message }: { code: string; message: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="rounded-xl border-2 border-dashed border-primary/40 bg-secondary px-4 py-2 font-mono text-lg font-extrabold tracking-widest text-violet-strong">
        {code}
      </span>
      <button type="button" onClick={copy} className="inline-flex h-10 items-center gap-1.5 rounded-xl border bg-card px-3 text-sm font-bold">
        {copied ? <Check className="size-4 text-success-foreground" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
        {copied ? "Copiado" : "Copiar"}
      </button>
      <a
        href={`https://wa.me/?text=${encodeURIComponent(message)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-10 items-center gap-1.5 rounded-xl border bg-card px-3 text-sm font-bold"
      >
        <Share2 className="size-4" aria-hidden="true" /> WhatsApp
      </a>
    </div>
  );
}
