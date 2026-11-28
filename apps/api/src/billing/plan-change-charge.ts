import { HttpStatus } from '@nestjs/common';
import { AppError } from '../common/app-error.js';
import type { Plan, PlanVersion, Prisma, Subscription } from '../generated/prisma/client.js';
import type { ChargeKind, SubscriptionStatus } from '../generated/prisma/enums.js';
import { monthlyRecurringCents } from './billing-rules.js';
import { quoteFor } from './discount-quote.js';
import type { Quote } from './discount-rules.js';
import { chargeDecision, changeDirection, proratedUpgradeCents } from './plan-change-rules.js';
import { chargeableVersion, latestVersion } from './plan-versions.js';

type Db = Prisma.TransactionClient;

export type ChargedSubscription = Subscription & { plan: Plan; planVersion: PlanVersion | null };

export interface PlanCharge {
  version: PlanVersion;
  kind: ChargeKind;
  amountCents: number;
  listCents: number;
  discount: Quote['discount'];
}

const ERRORS = {
  DOWNGRADE_NOT_SCHEDULED: 'Para bajar de plan, programa el cambio: se aplicará cuando venza tu plan actual.',
  PLAN_CHANGE_PREPAID: 'Ya pagaste el cambio de plan programado. Podrás hacer otro cambio cuando empiece.',
} as const;

export const currentTerms = (sub: ChargedSubscription) => sub.planVersion ?? sub.plan;

export async function chargeForPlan(
  db: Db,
  tenantId: string,
  sub: ChargedSubscription,
  effective: SubscriptionStatus,
  planId: string,
  today: string,
  now: Date,
  choice?: string,
) {
  const version = chargeableVersion(sub.planVersion, planId, await latestVersion(db, planId), today);
  const currentMonthly = monthlyRecurringCents(currentTerms(sub));
  const targetMonthly = monthlyRecurringCents(version);
  const direction = changeDirection(
    { paidAndCurrent: effective === 'ACTIVE' && !sub.plan.isTrial, currentPlanId: sub.planId, currentMonthlyCents: currentMonthly },
    planId,
    targetMonthly,
  );
  const decision = chargeDecision(direction, { scheduledPlanId: sub.scheduledPlanId, scheduledPaid: sub.scheduledPlanVersionId !== null }, planId);
  if ('error' in decision) throw new AppError(HttpStatus.CONFLICT, decision.error, ERRORS[decision.error]);
  if (decision.kind === 'PRORATED_UPGRADE') {
    const amountCents = proratedUpgradeCents(currentMonthly, targetMonthly, sub.currentPeriodEnd, now);
    return { version, kind: decision.kind, amountCents, listCents: amountCents, discount: null } satisfies PlanCharge;
  }
  const quote = await quoteFor(db, tenantId, version, today, choice);
  return { version, kind: decision.kind, amountCents: quote.amountCents, listCents: quote.listCents, discount: quote.discount } satisfies PlanCharge;
}
