import type { Me } from "@/types";
import { subscriptionPathFor } from "./plan-intent";

export type PurchaseStep = { kind: "redirect"; to: string; keepIntent: boolean } | { kind: "checkout"; code: string };

/** Where a visitor who chose a paid plan on the site goes next. */
export function purchaseStep(me: Me | null, code: string | null): PurchaseStep {
  if (!me) return { kind: "redirect", to: "/registro", keepIntent: Boolean(code) };
  if (!me.user.emailVerified) return { kind: "redirect", to: "/verificar-correo", keepIntent: Boolean(code) };
  if (!code) return { kind: "redirect", to: me.needsOnboarding ? "/onboarding" : "/dashboard", keepIntent: false };
  if (me.needsOnboarding) return { kind: "checkout", code };
  return { kind: "redirect", to: subscriptionPathFor(code), keepIntent: false };
}

export const paymentPath = (paymentId: string | null) => (paymentId ? `/dashboard/suscripcion/pago/${paymentId}` : "/dashboard/suscripcion");
