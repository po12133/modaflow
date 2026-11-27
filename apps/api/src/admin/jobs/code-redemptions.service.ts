import { Injectable, Logger } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { appliesToPlan, giftOutcome, giftText, type GiftOutcome } from '../../billing/code-rules.js';
import { latestVersion } from '../../billing/plan-versions.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { NotificationsService } from '../../notifications/notifications.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { effectiveStatus } from '../../subscriptions/entitlement-rules.js';
import { SubscriptionLifecycleService } from '../billing/subscription-lifecycle.service.js';

type Tx = Prisma.TransactionClient;
type Sub = Awaited<ReturnType<SubscriptionLifecycleService['lock']>>;
type Applied = Extract<GiftOutcome, { ok: true }>;

const LOCK_KEY = 6_042_002;
const BATCH = 50;
const dateText = (d: Date) => new Intl.DateTimeFormat('es-BO', { dateStyle: 'long', timeZone: 'America/La_Paz' }).format(d);

@Injectable()
export class CodeRedemptionsService {
  private readonly logger = new Logger(CodeRedemptionsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly lifecycle: SubscriptionLifecycleService,
    private readonly notifications: NotificationsService,
  ) {}

  @Interval('code-redemptions', 30_000)
  async tick(): Promise<void> {
    if (process.env['SCHEDULER_ENABLED'] === 'false') return;
    try {
      const applied = await this.run(new Date());
      if (applied > 0) this.logger.log(`Applied ${applied} free-time codes.`);
    } catch (error) {
      this.logger.error(`Code redemptions job failed: ${String(error)}`);
    }
  }

  async run(now: Date): Promise<number> {
    return this.prisma.$transaction(async (tx) => {
      const [lock] = await tx.$queryRaw<{ locked: boolean }[]>`SELECT pg_try_advisory_xact_lock(${LOCK_KEY}) AS locked`;
      if (!lock?.locked) return 0;
      const pending = await tx.$queryRaw<{ id: string }[]>`
        SELECT id FROM code_redemptions WHERE status = 'PENDING' ORDER BY created_at LIMIT ${BATCH} FOR UPDATE SKIP LOCKED`;
      let applied = 0;
      for (const { id } of pending) if (await this.applyOne(tx, id, now)) applied++;
      return applied;
    });
  }

  private async applyOne(tx: Tx, id: string, now: Date): Promise<boolean> {
    const r = await tx.codeRedemption.findUniqueOrThrow({ where: { id }, include: { discountCode: { include: { giftPlan: { select: { name: true } } } } } });
    const code = r.discountCode;
    const sub = await this.lifecycle.lock(tx, r.tenantId);
    const outcome: GiftOutcome =
      code.type === 'DISCOUNT'
        ? { ok: false, reason: 'Este código no es de tiempo gratis.' }
        : !appliesToPlan(code.planIds, sub.planId)
          ? { ok: false, reason: 'Este código no aplica a tu plan actual.' }
          : giftOutcome(
              {
                effective: effectiveStatus(sub, now),
                planId: sub.planId,
                planIsTrial: sub.plan.isTrial,
                currentPeriodEnd: sub.currentPeriodEnd,
                scheduledPlanId: sub.scheduledPlanId,
              },
              { type: code.type, giftPlanId: code.giftPlanId, giftDays: code.giftDays, giftMonths: code.giftMonths },
              now,
            );
    const gift = giftText({ giftDays: code.giftDays, giftMonths: code.giftMonths, giftPlanName: code.giftPlan?.name ?? null });
    if (!outcome.ok) {
      await tx.codeRedemption.update({ where: { id }, data: { status: 'REJECTED', note: outcome.reason.slice(0, 300), appliedAt: now } });
      await this.notify(tx, r.tenantId, id, { code: code.code, reason: outcome.reason });
      return false;
    }
    const versionId = outcome.planId === sub.planId && sub.planVersionId ? sub.planVersionId : (await latestVersion(tx, outcome.planId)).id;
    await tx.subscription.update({ where: { id: sub.id }, data: this.subscriptionChange(sub, outcome, versionId, now) });
    const note = `Código ${code.code}`;
    const period = await tx.subscriptionPeriod.create({
      data: {
        subscriptionId: sub.id,
        tenantId: r.tenantId,
        planId: outcome.planId,
        planVersionId: versionId,
        kind: 'GIFT',
        periodStart: outcome.start,
        periodEnd: outcome.end,
        amount: 0,
        note,
      },
    });
    await tx.subscriptionHistory.create({
      data: {
        subscriptionId: sub.id,
        tenantId: r.tenantId,
        action: 'CODE_REDEEMED',
        fromStatus: sub.status,
        toStatus: outcome.status,
        fromPlanId: sub.planId,
        toPlanId: outcome.planId,
        fromPeriodEnd: sub.currentPeriodEnd,
        toPeriodEnd: outcome.end,
        reason: note,
      },
    });
    await tx.codeRedemption.update({ where: { id }, data: { status: 'APPLIED', appliedAt: now, periodId: period.id } });
    const planName = outcome.switchNow && code.giftPlan ? code.giftPlan.name : sub.plan.name;
    await this.notify(tx, r.tenantId, id, { code: code.code, gift, planName, date: dateText(outcome.end) });
    return true;
  }

  private subscriptionChange(sub: Sub, outcome: Applied, versionId: string, now: Date): Prisma.SubscriptionUncheckedUpdateInput {
    if (outcome.switchNow) {
      return {
        planId: outcome.planId,
        planVersionId: versionId,
        status: outcome.status,
        startedAt: now,
        currentPeriodEnd: outcome.end,
        canceledAt: null,
        scheduledPlanId: null,
        scheduledPlanVersionId: null,
        scheduledFrom: null,
      };
    }
    if (outcome.deferred) {
      return {
        currentPeriodEnd: outcome.end,
        scheduledPlanId: outcome.planId,
        scheduledPlanVersionId: versionId,
        scheduledFrom: sub.scheduledFrom ?? sub.currentPeriodEnd,
      };
    }
    return { status: outcome.status, currentPeriodEnd: outcome.end };
  }

  private notify(tx: Tx, tenantId: string, id: string, data: { code: string; gift?: string; planName?: string; date?: string; reason?: string }) {
    return this.notifications.notify({ audience: 'TENANT', tenantId, type: 'CODE_APPLIED', dedupeKey: `tenant:code:${id}`, data }, tx);
  }
}
