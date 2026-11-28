import type { Me, SubscriptionStatus } from "@/types";

/** TRIAL: new store with the free trial · PAID: store for a paid purchase · otherwise where to go instead. */
export type OnboardingMode = { kind: "TRIAL" | "PAID" } | { kind: "REDIRECT"; to: string };

export function onboardingMode(me: Me, status: SubscriptionStatus | null, wantsTrial: boolean): OnboardingMode {
  if (me.needsOnboarding || !me.membership) return { kind: "TRIAL" };
  if (me.membership.hasStore) return { kind: "REDIRECT", to: "/dashboard" };
  if (status === "TRIALING" || status === "ACTIVE") return { kind: "PAID" };
  if (status === "PENDING_PAYMENT" && wantsTrial && me.trialAvailable) return { kind: "TRIAL" };
  return { kind: "REDIRECT", to: "/dashboard/suscripcion" };
}
