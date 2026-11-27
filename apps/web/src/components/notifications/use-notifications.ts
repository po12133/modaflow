"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AppNotification, NotificationPage } from "@modaflow/ui/types/billing";
import { deleteNotificationAction, loadNotificationsAction, markNotificationReadAction } from "@/actions/notifications";
import { allMarkedRead, emptied, markedRead, newArrivals, withoutNotification } from "@/lib/notifications";

const POLL_MS = 60_000;

export function useNotifications() {
  const [page, setPage] = useState<NotificationPage | null>(null);
  const [arrivals, setArrivals] = useState<AppNotification[]>([]);
  const latest = useRef<NotificationPage | null>(null);

  useEffect(() => {
    latest.current = page;
  }, [page]);

  const reload = useCallback(() => {
    void loadNotificationsAction().then((next) => {
      if (!next) return;
      const fresh = newArrivals(latest.current, next);
      latest.current = next;
      setPage(next);
      if (fresh.length) setArrivals(fresh);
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

  const dismissArrivals = useCallback(() => setArrivals([]), []);

  function markRead(id: string) {
    setArrivals((list) => list.filter((n) => n.id !== id));
    setPage((p) => (p ? markedRead(p, id) : p));
    void markNotificationReadAction(id);
  }

  function remove(id: string) {
    setArrivals((list) => list.filter((n) => n.id !== id));
    setPage((p) => (p ? withoutNotification(p, id) : p));
    void deleteNotificationAction(id);
  }

  function removeAll() {
    setArrivals([]);
    setPage((p) => (p ? emptied(p) : p));
    void deleteNotificationAction("all");
  }

  function markAll() {
    setPage((p) => (p ? allMarkedRead(p) : p));
    void markNotificationReadAction("all");
  }

  return { page, unread: page?.unread ?? 0, arrivals, dismissArrivals, remove, removeAll, reload, markRead, markAll };
}
