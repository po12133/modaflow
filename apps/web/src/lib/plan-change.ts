import type { Entitlements, Plan } from "@/types";

export type PlanAction = "NONE" | "PAY" | "RENEW" | "UPGRADE" | "SCHEDULE" | "PREPAY" | "SCHEDULED_PAID";

type PlanTarget = Pick<Plan, "code" | "isTrial" | "priceCents">;
type SubState = Pick<Entitlements, "status" | "plan" | "scheduledChange">;

export function planActionFor(sub: SubState, plan: PlanTarget, canPay: boolean): PlanAction {
  const scheduled = sub.scheduledChange;
  if (scheduled?.paid && scheduled.code === plan.code) return "SCHEDULED_PAID";
  if (plan.isTrial || !canPay) return "NONE";
  if (sub.status !== "ACTIVE" || sub.plan.isTrial) return "PAY";
  if (scheduled?.paid) return "NONE";
  if (plan.code === sub.plan.code) return "RENEW";
  if (plan.priceCents > sub.plan.priceCents) return "UPGRADE";
  return scheduled?.code === plan.code ? "PREPAY" : "SCHEDULE";
}

export function exceedsProducts(used: number, maxProducts: number): boolean {
  return used > maxProducts;
}
