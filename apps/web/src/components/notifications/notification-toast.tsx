"use client";

import { Bell, ChevronRight, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { AppNotification } from "@modaflow/ui/types/billing";
import { cn } from "@modaflow/ui/lib/utils";
import { TOAST_MS } from "@/lib/notifications";

const EXIT_MS = 300;

interface Props {
  items: AppNotification[];
  onRead: (id: string) => void;
  onDismiss: () => void;
}

export function NotificationToast({ items, onRead, onDismiss }: Props) {
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);
  const [paused, setPaused] = useState(false);
  const current = items[0];

  const close = useCallback(() => {
    setLeaving(true);
    setTimeout(() => {
      setLeaving(false);
      onDismiss();
    }, EXIT_MS);
  }, [onDismiss]);

  useEffect(() => {
    if (!current || paused) return;
    const timer = setTimeout(close, TOAST_MS);
    return () => clearTimeout(timer);
  }, [current, paused, close]);

  if (!current) return null;

  function open() {
    onRead(current!.id);
    close();
    if (current!.link) router.push(current!.link);
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] flex justify-center px-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
      <div
        role="status"
        aria-live="polite"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className={cn(
          "pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-2xl border bg-card p-3 shadow-[0_18px_40px_-18px_rgba(27,31,59,0.55)] duration-300",
          leaving ? "animate-out fade-out slide-out-to-top-full fill-mode-forwards" : "animate-in fade-in slide-in-from-top-full",
        )}
      >
        <button type="button" onClick={open} className="flex min-w-0 flex-1 items-start gap-3 text-left">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-gradient text-white">
            <Bell className="size-5" aria-hidden="true" />
          </span>
          <span className="grid min-w-0 flex-1 gap-0.5">
            <span className="truncate text-sm font-extrabold">{current.title}</span>
            <span className="line-clamp-2 text-sm text-ink-2">{current.body}</span>
            <span className="text-xs font-bold text-primary">
              {current.link ? "Toca para ver" : "Toca para marcar como leída"}
              {items.length > 1 && ` · ${items.length - 1} más`}
            </span>
          </span>
          {current.link && <ChevronRight className="mt-2.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />}
        </button>
        <button type="button" onClick={close} aria-label="Cerrar aviso" className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground">
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
