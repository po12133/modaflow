import type { SubscriptionStatus } from "@modaflow/ui/types/common";

/** FULL: whole panel · SETUP: paid but the store is not configured yet · BILLING: plans, payments, support and account · SUPPORT: support and account only. */
export type PanelAccess = "FULL" | "SETUP" | "BILLING" | "SUPPORT";

const BILLING_PATHS = ["/dashboard/suscripcion", "/dashboard/pagos", "/dashboard/notificaciones", "/dashboard/soporte", "/dashboard/cuenta"];
const SUPPORT_PATHS = ["/dashboard/soporte", "/dashboard/cuenta", "/dashboard/notificaciones"];

export function panelAccess(status: SubscriptionStatus, hasStore: boolean): PanelAccess {
  if (status === "SUSPENDED") return "SUPPORT";
  if (status !== "TRIALING" && status !== "ACTIVE") return "BILLING";
  return hasStore ? "FULL" : "SETUP";
}

export const restrictedPaths = (access: PanelAccess): string[] => (access === "SUPPORT" ? SUPPORT_PATHS : access === "BILLING" ? BILLING_PATHS : []);

export const restrictedHome = (access: PanelAccess): string => restrictedPaths(access)[0] ?? "/dashboard";

export function pathAllowed(access: PanelAccess, pathname: string): boolean {
  if (access === "FULL") return true;
  return restrictedPaths(access).some((p) => pathname === p || pathname.startsWith(`${p}/`));
}
