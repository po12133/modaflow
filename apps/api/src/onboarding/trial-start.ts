import type { Prisma } from '../generated/prisma/client.js';
import { latestVersion } from '../billing/plan-versions.js';
import { TRIAL_PLAN_CODE } from '../plans/plan-catalog.js';
import { addDays } from '../subscriptions/entitlement-rules.js';

type Tx = Prisma.TransactionClient;

export interface TrialInput {
  tenantId: string;
  userId: string;
  whatsapp: string;
}

export async function trialAvailable(tx: Tx, userId: string): Promise<boolean> {
  return !(await tx.trialGrant.findUnique({ where: { userId }, select: { id: true } }));
}

async function trialTerms(tx: Tx, now: Date) {
  const plan = await tx.plan.findUnique({ where: { code: TRIAL_PLAN_CODE } });
  if (!plan?.durationDays) throw new Error(`Plan "${TRIAL_PLAN_CODE}" missing: run the Prisma seed.`);
  const settings = await tx.platformSettings.findUnique({ where: { id: 1 }, select: { trialDays: true } });
  return { plan, version: await latestVersion(tx, plan.id), endsAt: addDays(now, settings?.trialDays ?? plan.durationDays) };
}

async function recordTrial(tx: Tx, input: TrialInput, subscriptionId: string, terms: Awaited<ReturnType<typeof trialTerms>>, start: Date, end: Date) {
  await tx.trialGrant.create({ data: { userId: input.userId, tenantId: input.tenantId, whatsappNormalized: input.whatsapp } });
  await tx.subscriptionPeriod.create({
    data: {
      subscriptionId,
      tenantId: input.tenantId,
      planId: terms.plan.id,
      planVersionId: terms.version.id,
      kind: 'TRIAL',
      periodStart: start,
      periodEnd: end,
      amount: 0,
    },
  });
  await tx.subscriptionHistory.create({
    data: {
      subscriptionId,
      tenantId: input.tenantId,
      action: 'TRIAL_STARTED',
      toStatus: 'TRIALING',
      toPlanId: terms.plan.id,
      toPeriodEnd: end,
      actorId: input.userId,
    },
  });
}

/** New business on the free trial; without trial eligibility it is created expired until a plan is paid. */
export async function createTrialSubscription(tx: Tx, input: TrialInput, now: Date) {
  const terms = await trialTerms(tx, now);
  const granted = await trialAvailable(tx, input.userId);
  const subscription = await tx.subscription.create({
    data: {
      tenantId: input.tenantId,
      planId: terms.plan.id,
      planVersionId: terms.version.id,
      status: granted ? 'TRIALING' : 'EXPIRED',
      startedAt: now,
      currentPeriodEnd: granted ? terms.endsAt : now,
    },
  });
  if (granted) await recordTrial(tx, input, subscription.id, terms, now, terms.endsAt);
  return { granted, endsAt: granted ? terms.endsAt : null };
}

/** A direct purchase still waiting for its first payment switches to the free trial (database-guarded transition). */
export async function switchPendingToTrial(tx: Tx, input: TrialInput, subscriptionId: string, now: Date) {
  const terms = await trialTerms(tx, now);
  const [row] = await tx.$queryRaw<{ ends: Date }[]>`SELECT mf_start_trial_from_pending(${subscriptionId}::uuid, ${terms.version.id}::uuid) AS ends`;
  const endsAt = row!.ends;
  await recordTrial(tx, input, subscriptionId, terms, now, endsAt);
  return { granted: true, endsAt };
}
