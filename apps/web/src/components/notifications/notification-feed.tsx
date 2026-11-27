"use client";

import { useState } from "react";
import type { AppNotification } from "@modaflow/ui/types/billing";
import { markNotificationReadAction } from "@/actions/notifications";
import { NotificationItems } from "./notification-items";

export function NotificationFeed({ items }: { items: AppNotification[] }) {
  const [read, setRead] = useState<Set<string>>(new Set());
  const shown = items.map((n) => (read.has(n.id) && !n.readAt ? { ...n, readAt: new Date().toISOString() } : n));

  function onRead(id: string) {
    setRead((prev) => new Set(prev).add(id));
    void markNotificationReadAction(id);
  }

  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
      <NotificationItems items={shown} onRead={onRead} />
    </div>
  );
}
