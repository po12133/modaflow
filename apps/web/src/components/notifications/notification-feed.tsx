"use client";

import { useState } from "react";
import type { NotificationPage } from "@modaflow/ui/types/billing";
import { deleteNotificationAction, markNotificationReadAction } from "@/actions/notifications";
import { allMarkedRead, emptied, markedRead, withoutNotification } from "@/lib/notifications";
import { NotificationActions } from "./notification-actions";
import { NotificationItems } from "./notification-items";

export function NotificationFeed({ initial }: { initial: NotificationPage }) {
  const [page, setPage] = useState(initial);

  return (
    <div className="grid gap-2">
      <div className="flex justify-end">
        <NotificationActions
          unread={page.unread}
          count={page.items.length}
          onMarkAll={() => {
            setPage(allMarkedRead);
            void markNotificationReadAction("all");
          }}
          onDeleteAll={() => {
            setPage(emptied);
            void deleteNotificationAction("all");
          }}
        />
      </div>
      <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <NotificationItems
          items={page.items}
          onRead={(id) => {
            setPage((p) => markedRead(p, id));
            void markNotificationReadAction(id);
          }}
          onDelete={(id) => {
            setPage((p) => withoutNotification(p, id));
            void deleteNotificationAction(id);
          }}
        />
      </div>
    </div>
  );
}
