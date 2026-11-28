"use client";

import { Check, Share2 } from "lucide-react";
import { useState } from "react";
import { cn } from "@modaflow/ui/lib/utils";
import { absoluteUrl, shareContent } from "@/services/web-share";

const RESET_MS = 2000;

interface ShareButtonProps {
  title: string;
  text?: string;
  path?: string;
  label?: string;
  iconOnly?: boolean;
  className?: string;
}

export function ShareButton({ title, text, path, label = "Compartir", iconOnly = false, className }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const result = await shareContent({ title, text, url: path ? absoluteUrl(path) : undefined });
    if (result !== "copied") return;
    setCopied(true);
    setTimeout(() => setCopied(false), RESET_MS);
  }

  const Icon = copied ? Check : Share2;
  return (
    <button
      type="button"
      onClick={share}
      aria-label={copied ? "Enlace copiado" : label}
      title={copied ? "Enlace copiado" : label}
      className={cn("inline-flex items-center justify-center gap-1.5 font-bold", className)}
    >
      <Icon className="size-4" aria-hidden="true" />
      {!iconOnly && (copied ? "Copiado" : label)}
    </button>
  );
}
