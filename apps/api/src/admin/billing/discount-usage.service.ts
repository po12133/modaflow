import { Injectable } from '@nestjs/common';
import type { PlanChangeRequest, Prisma } from '../../generated/prisma/client.js';
import { commissionCents, referralRewardDays } from '../../billing/discount-rules.js';
import { fromCents } from '../../sales/sale-math.js';
import { NotificationsService } from '../../notifications/notifications.service.js';
import { effectiveStatus } from '../../subscriptions/entitlement-rules.js';
import { SubscriptionLifecycleService } from './subscription-lifecycle.service.js';

type Tx = Prisma.TransactionClient;
const DAY_MS = 86_400_000;
const dateText = (d: Date) => new Intl.DateTimeFormat('es-BO', { dateStyle: 'long', timeZone: 'America/La_Paz' }).format(d);

@Injectable()
export class DiscountUsageService {
  constructor(
    private readonly lifecycle: SubscriptionLifecycleService,
    private readonly notifications: NotificationsService,
  ) {}

  /** Runs inside the approval transaction: spends one discounted payment and rewards the referrer on the first paid plan. */
  async onApproved(tx: Tx, request: PlanChangeRequest, actorId: string, now: Date) {
    if (request.tenantDiscountId) {
      const grant = await tx.tenantDiscount.findUniqueOrThrow({
        where: { id: request.tenantDiscountId },
        select: { paymentsLeft: true, discountCode: { select: { id: true, commissionPercent: true, commissionPayee: true } } },
      });
      await this.recordCommission(tx, request, grant.discountCode);
      await tx.tenantDiscount.update({
        where: { id: request.tenantDiscountId },
        data: { usedPayments: { increment: 1 }, ...(grant.paymentsLeft === null ? {} : { paymentsLeft: Math.max(0, grant.paymentsLeft - 1) }) },
      });
    }
    const referral = await tx.tenantDiscount.findFirst({
      where: { tenantId: request.tenantId, source: 'REFERRAL', referrerRewardedAt: null },
      select: { id: true, referrerTenantId: true },
    });
    if (!referral) return null;
    const days = referral.referrerTenantId ? await this.reward(tx, referral.referrerTenantId, request.tenantId, actorId, now) : 0;
    await tx.tenantDiscount.update({ where: { id: referral.id }, data: { referrerRewardedAt: now, referrerRewardDays: days } });
    return { referrerTenantId: referral.referrerTenantId, days };
  }

  /** Commission for whoever promotes the code, owed on every approved payment that used it. */
  private async recordCommission(
    tx: Tx,
    request: PlanChangeRequest,
    code: { id: string; commissionPercent: number | null; commissionPayee: string | null } | null,
  ) {
    if (!code?.commissionPercent || !code.commissionPayee || !request.amountConfirmed) return;
    const paidCents = Math.round(request.amountConfirmed.toNumber() * 100);
    await tx.codeCommission.create({
      data: {
        discountCodeId: code.id,
        paymentRequestId: request.id,
        tenantId: request.tenantId,
        payee: code.commissionPayee,
        percent: code.commissionPercent,
        baseAmount: fromCents(paidCents),
        amount: fromCents(commissionCents(paidCents, code.commissionPercent)),
      },
    });
  }

  private async reward(tx: Tx, referrerId: string, invitedId: string, actorId: string, now: Date): Promise<number> {
    const [settings, invited] = await Promise.all([
      tx.platformSettings.findUniqueOrThrow({ where: { id: 1 }, select: { referralRewardDays: true } }),
      tx.tenant.findUniqueOrThrow({ where: { id: invitedId }, select: { name: true } }),
    ]);
    if (settings.referralRewardDays <= 0) return 0;
    const sub = await this.lifecycle.lock(tx, referrerId);
    const effective = effectiveStatus(sub, now);
    const days = referralRewardDays(settings.referralRewardDays, { planIsTrial: sub.plan.isTrial, effective });
    if (days === 0) return 0;
    const start = new Date(Math.max(sub.currentPeriodEnd.getTime(), now.getTime()));
    const end = new Date(start.getTime() + days * DAY_MS);
    const status = effective === 'EXPIRED' ? (sub.plan.isTrial ? 'TRIALING' : 'ACTIVE') : sub.status;
    const reason = `Invitación: ${invited.name}`.slice(0, 300);
    await tx.subscription.update({ where: { id: sub.id }, data: { status, currentPeriodEnd: end } });
    await tx.subscriptionPeriod.create({
      data: {
        subscriptionId: sub.id,
        tenantId: referrerId,
        planId: sub.planId,
        planVersionId: sub.planVersionId,
        kind: 'EXTENSION',
        periodStart: start,
        periodEnd: end,
        amount: 0,
        createdById: actorId,
        note: reason,
      },
    });
    await tx.subscriptionHistory.create({
      data: {
        subscriptionId: sub.id,
        tenantId: referrerId,
        action: 'REFERRAL_REWARDED',
        fromStatus: sub.status,
        toStatus: status,
        fromPeriodEnd: sub.currentPeriodEnd,
        toPeriodEnd: end,
        reason,
        actorStaffId: actorId,
      },
    });
    await this.notifications.notify(
      {
        audience: 'TENANT',
        tenantId: referrerId,
        type: 'REFERRAL_REWARDED',
        dedupeKey: `tenant:referral:${invitedId}`,
        data: { tenantName: invited.name, days, planName: sub.plan.name, date: dateText(end) },
      },
      tx,
    );
    return days;
  }
}
