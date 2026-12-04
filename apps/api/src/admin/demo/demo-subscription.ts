import { HttpStatus } from '@nestjs/common';
import { latestVersion } from '../../billing/plan-versions.js';
import { AppError } from '../../common/app-error.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { DEMO_PERIOD_END, DEMO_PLAN_CODE } from '../../plans/demo-plan.js';

type Tx = Prisma.TransactionClient;

async function lockSubscription(tx: Tx, tenantId: string) {
  const rows = await tx.$queryRaw<{ id: string }[]>`SELECT id FROM subscriptions WHERE tenant_id = ${tenantId}::uuid FOR UPDATE`;
  if (!rows[0]) throw new AppError(HttpStatus.NOT_FOUND, 'SUBSCRIPTION_NOT_FOUND', 'El negocio no tiene suscripción.');
  return tx.subscription.findUniqueOrThrow({ where: { id: rows[0].id } });
}

/** Moves the shop to the hidden Demo plan, active with no expiry. */
export async function startDemoSubscription(tx: Tx, tenantId: string, staffId: string, now: Date) {
  const plan = await tx.plan.findUnique({ where: { code: DEMO_PLAN_CODE } });
  if (!plan) throw new AppError(HttpStatus.NOT_FOUND, 'PLAN_NOT_FOUND', 'Falta el plan Demo: ejecuta el seed de la base de datos.');
  const version = await latestVersion(tx, plan.id);
  const sub = await lockSubscription(tx, tenantId);
  await tx.subscription.update({
    where: { id: sub.id },
    data: {
      planId: plan.id,
      planVersionId: version.id,
      status: 'ACTIVE',
      startedAt: now,
      currentPeriodEnd: DEMO_PERIOD_END,
      canceledAt: null,
      suspendedAt: null,
      suspendedFrom: null,
      scheduledPlanId: null,
      scheduledPlanVersionId: null,
      scheduledFrom: null,
    },
  });
  await tx.subscriptionHistory.create({
    data: {
      subscriptionId: sub.id,
      tenantId,
      action: 'PLAN_CHANGED',
      fromStatus: sub.status,
      toStatus: 'ACTIVE',
      fromPlanId: sub.planId,
      toPlanId: plan.id,
      fromPeriodEnd: sub.currentPeriodEnd,
      toPeriodEnd: DEMO_PERIOD_END,
      reason: 'Convertida en tienda demo',
      actorStaffId: staffId,
    },
  });
}

/** A shop that is no longer the demo stops working until it buys a plan like any other. */
export async function endDemoSubscription(tx: Tx, tenantId: string, staffId: string, now: Date) {
  const sub = await lockSubscription(tx, tenantId);
  await tx.subscription.update({ where: { id: sub.id }, data: { status: 'EXPIRED', currentPeriodEnd: now } });
  await tx.subscriptionHistory.create({
    data: {
      subscriptionId: sub.id,
      tenantId,
      action: 'EXPIRED',
      fromStatus: sub.status,
      toStatus: 'EXPIRED',
      fromPlanId: sub.planId,
      toPlanId: sub.planId,
      fromPeriodEnd: sub.currentPeriodEnd,
      toPeriodEnd: now,
      reason: 'Dejó de ser la tienda demo',
      actorStaffId: staffId,
    },
  });
}
