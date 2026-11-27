import { describe, expect, it } from "vitest";
import type { AppNotification, NotificationPage } from "@modaflow/ui/types/billing";
import { allMarkedRead, badgeText, emptied, markedRead, newArrivals, withoutNotification } from "./notifications";

const item = (id: string, readAt: string | null = null): AppNotification => ({
  id,
  audience: "TENANT",
  type: "PAYMENT_APPROVED",
  title: "Pago aprobado",
  body: "Tu plan está activo.",
  link: null,
  readAt,
  emailStatus: "SENT",
  createdAt: "2026-11-27T10:00:00.000Z",
});

const page = (items: AppNotification[]): NotificationPage => ({
  items,
  total: items.length,
  unread: items.filter((n) => !n.readAt).length,
  page: 1,
  pageSize: 20,
  totalPages: 1,
});

describe("notification bell", () => {
  it("shows the counter only with unread items and caps it", () => {
    expect(badgeText(0)).toBeNull();
    expect(badgeText(3)).toBe("3");
    expect(badgeText(150)).toBe("99+");
  });

  it("marks one notification as read once", () => {
    const start = page([item("a"), item("b")]);
    const next = markedRead(start, "a", "now");
    expect(next.unread).toBe(1);
    expect(next.items[0]!.readAt).toBe("now");
    expect(markedRead(next, "a")).toBe(next);
    expect(markedRead(next, "missing")).toBe(next);
  });

  it("marks everything as read and keeps earlier read dates", () => {
    const next = allMarkedRead(page([item("a", "before"), item("b")]), "now");
    expect(next.unread).toBe(0);
    expect(next.items.map((n) => n.readAt)).toEqual(["before", "now"]);
  });
});

describe("new arrivals", () => {
  it("ignores the first load and returns only unseen unread notifications", () => {
    const first = page([item("a")]);
    expect(newArrivals(null, first)).toEqual([]);
    const next = page([item("c"), item("b", "read"), item("a")]);
    expect(newArrivals(first, next).map((n) => n.id)).toEqual(["c"]);
  });
});

describe("deleting notifications", () => {
  it("removes one and adjusts the counters", () => {
    const start = page([item("a"), item("b", "read")]);
    expect(withoutNotification(start, "a")).toMatchObject({ total: 1, unread: 0 });
    expect(withoutNotification(start, "b")).toMatchObject({ total: 1, unread: 1 });
    expect(withoutNotification(start, "x")).toBe(start);
    expect(emptied(start)).toMatchObject({ items: [], total: 0, unread: 0 });
  });
});
