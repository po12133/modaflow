"use client";

import { useCallback, useEffect, useState } from "react";
import type { NotificationPage } from "@modaflow/ui/types/billing";
import { loadNotificationsAction, markNotificationReadAction } from "@/actions/notifications";
import { allMarkedRead, markedRead } from "@/lib/notifications";

const POLL_MS = 60_000;

export function useNotifications() {
  const [page, setPage] = useState<NotificationPage | null>(null);

  const reload = useCallback(() => {
    void loadNotificationsAction().then((next) => {
      if (next) setPage(next);
    });
  }, []);

  useEffect(() => {
    const visible = () => document.visibilityState === "visible" && reload();
    const timer = setInterval(visible, POLL_MS);
    const onMessage = (event: MessageEvent) => event.data?.type === "modaflow:notification" && reload();
    const first = setTimeout(reload, 0);
    document.addEventListener("visibilitychange", visible);
    navigator.serviceWorker?.addEventListener("message", onMessage);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
      document.removeEventListener("visibilitychange", visible);
      navigator.serviceWorker?.removeEventListener("message", onMessage);
    };
  }, [reload]);

  function markRead(id: string) {
    setPage((p) => (p ? markedRead(p, id) : p));
    void markNotificationReadAction(id);
  }

  function markAll() {
    setPage((p) => (p ? allMarkedRead(p) : p));
    void markNotificationReadAction("all");
  }

  return { page, unread: page?.unread ?? 0, reload, markRead, markAll };
}
