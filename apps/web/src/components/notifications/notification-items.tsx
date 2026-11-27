"use client";

import { useRouter } from "next/navigation";
import { ChevronRight, Trash2 } from "lucide-react";
import type { AppNotification } from "@modaflow/ui/types/billing";
import { formatDateTime } from "@modaflow/ui/lib/format";
import { cn } from "@modaflow/ui/lib/utils";

interface Props {
  items: AppNotification[];
  onRead: (id: string) => void;
  onDelete: (id: string) => void;
  onNavigate?: () => void;
  compact?: boolean;
}

export function NotificationItems({ items, onRead, onDelete, onNavigate, compact }: Props) {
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
        <li key={n.id} className={cn("flex items-start", !n.readAt && "bg-secondary/40")}>
          <button type="button" onClick={() => open(n)} className="flex min-w-0 flex-1 items-start gap-3 p-3.5 pr-1 text-left hover:bg-muted/50">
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
          <button
            type="button"
            onClick={() => onDelete(n.id)}
            aria-label={`Borrar notificación: ${n.title}`}
            className="m-2 grid size-9 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 className="size-4" aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  );
}
