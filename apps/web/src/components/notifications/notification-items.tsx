"use client";

import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";
import type { AppNotification } from "@modaflow/ui/types/billing";
import { formatDateTime } from "@modaflow/ui/lib/format";
import { cn } from "@modaflow/ui/lib/utils";

interface Props {
  items: AppNotification[];
  onRead: (id: string) => void;
  onNavigate?: () => void;
  compact?: boolean;
}

export function NotificationItems({ items, onRead, onNavigate, compact }: Props) {
  const router = useRouter();

  function open(n: AppNotification) {
    if (!n.readAt) onRead(n.id);
    if (!n.link) return;
    onNavigate?.();
    router.push(n.link);
  }

  if (items.length === 0) return <p className="p-6 text-center text-sm text-muted-foreground">No tienes notificaciones.</p>;
  return (
    <ul className="divide-y">
      {items.map((n) => (
        <li key={n.id}>
          <button
            type="button"
            onClick={() => open(n)}
            className={cn("flex w-full items-start gap-3 p-3.5 text-left hover:bg-muted/50", !n.readAt && "bg-secondary/40")}
          >
            <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.readAt ? "bg-transparent" : "bg-primary")} aria-hidden="true" />
            <span className="grid min-w-0 flex-1 gap-0.5">
              <span className={cn("text-sm", n.readAt ? "font-semibold text-ink-2" : "font-extrabold")}>
                {n.title}
                {!n.readAt && <span className="sr-only"> (no leída)</span>}
              </span>
              <span className={cn("text-sm text-ink-2", compact && "line-clamp-2")}>{n.body}</span>
              <span className="text-xs text-muted-foreground">{formatDateTime(n.createdAt)}</span>
            </span>
            {n.link && <ChevronRight className="mt-1 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />}
          </button>
        </li>
      ))}
    </ul>
  );
}
