import type { AppNotification, NotificationPage } from "@modaflow/ui/types/billing";

export const BELL_LIMIT = 8;

export function badgeText(unread: number): string | null {
  if (unread <= 0) return null;
  return unread > 99 ? "99+" : String(unread);
}

export function markedRead(page: NotificationPage, id: string, at = new Date().toISOString()): NotificationPage {
  const target = page.items.find((n) => n.id === id);
  if (!target || target.readAt) return page;
  return { ...page, unread: Math.max(0, page.unread - 1), items: page.items.map((n) => (n.id === id ? { ...n, readAt: at } : n)) };
}

export function allMarkedRead(page: NotificationPage, at = new Date().toISOString()): NotificationPage {
  return { ...page, unread: 0, items: page.items.map((n): AppNotification => (n.readAt ? n : { ...n, readAt: at })) };
}

export const TOAST_MS = 6000;

export function newArrivals(previous: NotificationPage | null, next: NotificationPage): AppNotification[] {
  if (!previous) return [];
  const known = new Set(previous.items.map((n) => n.id));
  return next.items.filter((n) => !n.readAt && !known.has(n.id));
}

export function withoutNotification(page: NotificationPage, id: string): NotificationPage {
  const target = page.items.find((n) => n.id === id);
  if (!target) return page;
  return {
    ...page,
    total: Math.max(0, page.total - 1),
    unread: target.readAt ? page.unread : Math.max(0, page.unread - 1),
    items: page.items.filter((n) => n.id !== id),
  };
}

export const emptied = (page: NotificationPage): NotificationPage => ({ ...page, items: [], total: 0, unread: 0, totalPages: 1 });
