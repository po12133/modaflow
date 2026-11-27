import { monthlyRecurringCents } from '../../billing/billing-rules.js';
import { latestVersion } from '../../billing/plan-versions.js';
import type { Prisma } from '../../generated/prisma/client.js';

type Tx = Prisma.TransactionClient;

export async function applyScheduledPlanChanges(tx: Tx, now: Date): Promise<number> {
  const due = await tx.$queryRaw<{ id: string }[]>`
    SELECT id FROM subscriptions WHERE scheduled_from IS NOT NULL AND scheduled_from <= ${now} ORDER BY id FOR UPDATE SKIP LOCKED`;
  let applied = 0;
  for (const { id } of due) {
    const sub = await tx.subscription.findUniqueOrThrow({ where: { id }, include: { plan: true, planVersion: true, scheduledPlanVersion: true } });
    const clear = { scheduledPlanId: null, scheduledPlanVersionId: null, scheduledFrom: null };
    if (!sub.scheduledPlanId) continue;
    const target = sub.scheduledPlanVersion ?? (await latestVersion(tx, sub.scheduledPlanId));
    const settledByStaff = sub.scheduledPlanVersionId !== null;
    const cheaper = monthlyRecurringCents(target) < monthlyRecurringCents(sub.planVersion ?? sub.plan);
    if ((!settledByStaff && !cheaper) || target.planId !== sub.scheduledPlanId) {
      await tx.subscription.update({ where: { id }, data: clear });
      continue;
    }
    await tx.subscription.update({ where: { id }, data: { ...clear, planId: target.planId, planVersionId: target.id } });
    await tx.subscriptionHistory.create({
      data: {
        subscriptionId: id,
        tenantId: sub.tenantId,
        action: 'PLAN_CHANGED',
        fromStatus: sub.status,
        toStatus: sub.status,
        fromPlanId: sub.planId,
        toPlanId: target.planId,
        fromPeriodEnd: sub.currentPeriodEnd,
        toPeriodEnd: sub.currentPeriodEnd,
        reason: 'Cambio de plan programado',
      },
    });
    applied++;
  }
  return applied;
}
