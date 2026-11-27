"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import type { NotificationPage } from "@modaflow/ui/types/billing";
import { api } from "@/lib/api";

const target = z.union([z.literal("all"), z.uuid()]);

export async function loadNotificationsAction(): Promise<NotificationPage | null> {
  try {
    return await api<NotificationPage>("/notifications?page=1");
  } catch {
    return null;
  }
}

export async function markNotificationReadAction(id: string): Promise<void> {
  if (!target.safeParse(id).success) return;
  try {
    await api(id === "all" ? "/notifications/read-all" : `/notifications/${id}/read`, { method: "POST" });
  } catch {
    return;
  }
  refresh();
}

export async function deleteNotificationAction(id: string): Promise<boolean> {
  if (!target.safeParse(id).success) return false;
  try {
    await api(id === "all" ? "/notifications" : `/notifications/${id}`, { method: "DELETE" });
  } catch {
    return false;
  }
  refresh();
  return true;
}
