import { describe, expect, it } from "vitest";
import { exceedsProducts, planActionFor } from "./plan-change";

const plan = (code: string, priceCents: number, isTrial = false) => ({ code, priceCents, isTrial });
const active = {
  status: "ACTIVE" as const,
  plan: { id: "p", code: "pro", name: "Pro", isTrial: false, priceCents: 6000, billingPeriod: "MONTHLY" },
  scheduledChange: null,
};
const scheduled = (paid: boolean) => ({ ...active, scheduledChange: { code: "basico", name: "Básico", maxProducts: 50, from: "2026-12-27", paid } });

describe("planActionFor", () => {
  it("offers renew, upgrade or schedule against an active paid plan", () => {
    expect(planActionFor(active, plan("pro", 6000), true)).toBe("RENEW");
    expect(planActionFor(active, plan("premium", 9000), true)).toBe("UPGRADE");
    expect(planActionFor(active, plan("basico", 3000), true)).toBe("SCHEDULE");
    expect(planActionFor(active, plan("gratis", 0, true), true)).toBe("NONE");
  });

  it("lets any plan be paid outright during a trial or after expiry", () => {
    expect(planActionFor({ ...active, plan: { ...active.plan, isTrial: true } }, plan("basico", 3000), true)).toBe("PAY");
    expect(planActionFor({ ...active, status: "EXPIRED" }, plan("basico", 3000), true)).toBe("PAY");
  });

  it("offers prepaying the scheduled plan and freezes the rest once it is paid", () => {
    expect(planActionFor(scheduled(false), plan("basico", 3000), true)).toBe("PREPAY");
    expect(planActionFor(scheduled(false), plan("premium", 9000), true)).toBe("UPGRADE");
    expect(planActionFor(scheduled(true), plan("basico", 3000), false)).toBe("SCHEDULED_PAID");
    expect(planActionFor(scheduled(true), plan("pro", 6000), true)).toBe("NONE");
  });

  it("hides actions when the owner cannot pay", () => {
    expect(planActionFor(active, plan("premium", 9000), false)).toBe("NONE");
  });

  it("flags plans that hold fewer products than the shop has", () => {
    expect(exceedsProducts(60, 50)).toBe(true);
    expect(exceedsProducts(50, 50)).toBe(false);
  });
});
