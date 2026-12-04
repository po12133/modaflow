import { describe, expect, it } from "vitest";
import type { Me } from "@/types";
import { paymentPath, purchaseStep } from "./purchase-route";

const me = (over: { verified?: boolean; onboarded?: boolean } = {}): Me => ({
  user: { id: "u", name: "Ana", email: "ana@x.com", createdAt: "2026-11-01", emailVerified: over.verified ?? true },
  membership: over.onboarded ? { tenantId: "t", tenantName: "Ana", role: "OWNER", hasStore: false, demoMode: null } : null,
  needsOnboarding: !over.onboarded,
  trialAvailable: true,
});

describe("purchaseStep", () => {
  it("asks visitors to sign up and keeps the chosen plan", () => {
    expect(purchaseStep(null, "pro")).toEqual({ kind: "redirect", to: "/registro", keepIntent: true });
  });

  it("waits for the email to be verified", () => {
    expect(purchaseStep(me({ verified: false }), "pro")).toEqual({ kind: "redirect", to: "/verificar-correo", keepIntent: true });
  });

  it("starts the purchase for verified accounts without a business", () => {
    expect(purchaseStep(me(), "pro")).toEqual({ kind: "checkout", code: "pro" });
  });

  it("sends existing businesses to the plan on the subscription page", () => {
    expect(purchaseStep(me({ onboarded: true }), "pro")).toEqual({ kind: "redirect", to: "/dashboard/suscripcion?plan=pro#plan-pro", keepIntent: false });
  });

  it("falls back to the normal flow without a chosen plan", () => {
    expect(purchaseStep(me(), null)).toEqual({ kind: "redirect", to: "/onboarding", keepIntent: false });
  });
});

describe("paymentPath", () => {
  it("opens the pending payment when there is one", () => {
    expect(paymentPath("abc")).toBe("/dashboard/suscripcion/pago/abc");
    expect(paymentPath(null)).toBe("/dashboard/suscripcion");
  });
});
