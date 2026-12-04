import { describe, expect, it } from "vitest";
import type { Me } from "@/types";
import { onboardingMode } from "./onboarding-mode";

const me = (membership: Me["membership"], trialAvailable = true): Me => ({
  user: { id: "u", name: "Ana", email: "ana@x.com", createdAt: "2026-11-01", emailVerified: true },
  membership,
  needsOnboarding: membership === null,
  trialAvailable,
});
const bought = { tenantId: "t", tenantName: "Ana", role: "OWNER" as const, hasStore: false, demoMode: null };

describe("onboardingMode", () => {
  it("starts the free trial for accounts without a business", () => {
    expect(onboardingMode(me(null), null, false)).toEqual({ kind: "TRIAL" });
  });

  it("sets up the store once the purchased plan is paid", () => {
    expect(onboardingMode(me(bought), "ACTIVE", false)).toEqual({ kind: "PAID" });
  });

  it("keeps unpaid purchases on the subscription page", () => {
    expect(onboardingMode(me(bought), "PENDING_PAYMENT", false)).toEqual({ kind: "REDIRECT", to: "/dashboard/suscripcion" });
  });

  it("lets an unpaid purchase switch to the trial while it is available", () => {
    expect(onboardingMode(me(bought), "PENDING_PAYMENT", true)).toEqual({ kind: "TRIAL" });
    expect(onboardingMode(me(bought, false), "PENDING_PAYMENT", true)).toEqual({ kind: "REDIRECT", to: "/dashboard/suscripcion" });
  });

  it("sends businesses with a store to the panel", () => {
    expect(onboardingMode(me({ ...bought, hasStore: true }), "ACTIVE", false)).toEqual({ kind: "REDIRECT", to: "/dashboard" });
  });
});
