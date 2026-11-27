"use client";

import Link from "next/link";
import { Bell } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { badgeText, BELL_LIMIT } from "@/lib/notifications";
import { NotificationActions } from "./notification-actions";
import { NotificationItems } from "./notification-items";
import { NotificationToast } from "./notification-toast";
import { useNotifications } from "./use-notifications";

export function NotificationBell() {
  const { page, unread, arrivals, dismissArrivals, markRead, markAll, remove, removeAll } = useNotifications();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const badge = badgeText(unread);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => box.current && !box.current.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={box} className="relative shrink-0">
      <NotificationToast items={open ? [] : arrivals} onRead={markRead} onDismiss={dismissArrivals} />
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={badge ? `Notificaciones: ${unread} sin leer` : "Notificaciones"}
        className="relative grid size-10 place-items-center rounded-xl border bg-white text-ink-2 shadow-sm"
      >
        <Bell className="size-5" aria-hidden="true" />
        {badge && (
          <span className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-destructive px-1 text-[0.65rem] font-extrabold text-white ring-2 ring-background">
            {badge}
          </span>
        )}
      </button>
      {open && (
        <div
          role="dialog"
          aria-label="Notificaciones"
          className="fixed inset-x-3 top-[4.25rem] z-50 overflow-hidden rounded-2xl border bg-card shadow-xl sm:absolute sm:inset-x-auto sm:top-full sm:right-0 sm:mt-2 sm:w-96"
        >
          <div className="flex items-center justify-between gap-2 border-b px-3.5 py-2.5">
            <p className="font-extrabold">Notificaciones</p>
            <NotificationActions unread={unread} count={page?.items.length ?? 0} onMarkAll={markAll} onDeleteAll={removeAll} />
          </div>
          <div className="max-h-[60dvh] overflow-y-auto">
            {page ? (
              <NotificationItems items={page.items.slice(0, BELL_LIMIT)} onRead={markRead} onDelete={remove} onNavigate={() => setOpen(false)} compact />
            ) : (
              <p className="p-6 text-center text-sm text-muted-foreground">Cargando…</p>
            )}
          </div>
          <Link href="/dashboard/notificaciones" onClick={() => setOpen(false)} className="block border-t py-3 text-center text-sm font-bold text-primary">
            Ver todas
          </Link>
        </div>
      )}
    </div>
  );
}
