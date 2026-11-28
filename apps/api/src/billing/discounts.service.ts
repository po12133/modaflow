import { DEFAULT_TIMEZONE, formatLocalDate, localDateOf } from '../common/zoned-time.js';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { invalidCode, redeemDiscountCode, redeemGiftCode } from './code-redemption.js';
import { giftText } from './code-rules.js';
import { codeLabel, REFERRAL_LABEL } from './discount-quote.js';
import { HttpStatus, Injectable } from '@nestjs/common';
import { AppError } from '../common/app-error.js';
import { normalizeCode, removeDiscountProblem, termsText } from './discount-rules.js';

type Tx = Prisma.TransactionClient;
export type RedeemedKind = 'DISCOUNT' | 'REFERRAL' | 'GIFT';

const GIFT_SELECT = {
  id: true,
  status: true,
  note: true,
  createdAt: true,
  appliedAt: true,
  discountCode: { select: { code: true, giftDays: true, giftMonths: true, giftPlan: { select: { name: true } } } },
  period: { select: { periodStart: true, periodEnd: true } },
} as const;

@Injectable()
export class DiscountsService {
  constructor(private readonly prisma: PrismaService) {}

  async view(tenantId: string) {
    const [tenant, settings, grants, gifts, plans, invited, rewarded, paid, sub] = await Promise.all([
      this.prisma.tenant.findUniqueOrThrow({ where: { id: tenantId }, select: { referralCode: true, referredById: true } }),
      this.prisma.platformSettings.findUniqueOrThrow({ where: { id: 1 } }),
      this.prisma.tenantDiscount.findMany({
        where: { tenantId, OR: [{ paymentsLeft: null }, { paymentsLeft: { gt: 0 } }] },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          source: true,
          kind: true,
          value: true,
          planIds: true,
          paymentsLeft: true,
          usedPayments: true,
          createdAt: true,
          discountCode: { select: { code: true, description: true } },
        },
      }),
      this.prisma.codeRedemption.findMany({ where: { tenantId }, orderBy: { createdAt: 'desc' }, take: 10, select: GIFT_SELECT }),
      this.prisma.plan.findMany({ select: { id: true, name: true } }),
      this.prisma.tenant.count({ where: { referredById: tenantId } }),
      this.prisma.tenantDiscount.count({ where: { referrerTenantId: tenantId, referrerRewardedAt: { not: null }, referrerRewardDays: { gt: 0 } } }),
      this.hasPaid(this.prisma, tenantId),
      this.prisma.subscription.findUnique({ where: { tenantId }, select: { plan: { select: { isTrial: true } } } }),
    ]);
    const planName = new Map(plans.map((p) => [p.id, p.name]));
    const referral =
      settings.referralEnabled && paid
        ? {
            code: tenant.referralCode,
            discount: termsText({ kind: settings.referralDiscountKind, value: settings.referralDiscountValue }),
            payments: settings.referralPayments,
            rewardDays: settings.referralRewardDays,
            rewardNeedsPaidPlan: sub?.plan.isTrial ?? true,
            invited,
            rewarded,
          }
        : null;
    return {
      referral,
      canUseReferral: settings.referralEnabled && !tenant.referredById && !paid,
      grants: grants.map(({ discountCode, planIds, ...g }) => ({
        ...g,
        label: discountCode ? codeLabel(discountCode.code) : REFERRAL_LABEL,
        description: discountCode?.description ?? null,
        terms: termsText(g),
        planNames: planIds.map((id) => planName.get(id)).filter((n): n is string => Boolean(n)),
      })),
      gifts: gifts.map(({ discountCode: c, period, ...g }) => ({
        ...g,
        code: c.code,
        gift: giftText({ giftDays: c.giftDays, giftMonths: c.giftMonths, giftPlanName: c.giftPlan?.name ?? null }),
        periodStart: period?.periodStart ?? null,
        periodEnd: period?.periodEnd ?? null,
      })),
    };
  }

  async redeem(tenantId: string, raw: string) {
    const code = normalizeCode(raw);
    const now = new Date();
    const today = formatLocalDate(localDateOf(now, DEFAULT_TIMEZONE));
    let redeemed: RedeemedKind;
    try {
      redeemed = await this.prisma.$transaction(async (tx): Promise<RedeemedKind> => {
        const discount = await tx.discountCode.findUnique({ where: { code } });
        if (discount) {
          await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${discount.id}))`;
          if (discount.type === 'DISCOUNT') {
            await redeemDiscountCode(tx, tenantId, discount, today);
            return 'DISCOUNT';
          }
          await redeemGiftCode(tx, tenantId, discount, today, now);
          return 'GIFT';
        }
        const referrer = await tx.tenant.findUnique({ where: { referralCode: code }, select: { id: true } });
        if (!referrer) throw invalidCode();
        await this.redeemReferral(tx, tenantId, referrer.id);
        return 'REFERRAL';
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') throw invalidCode('Ya usaste este código.');
      throw error;
    }
    return { ...(await this.view(tenantId)), redeemed };
  }

  async remove(tenantId: string, id: string) {
    await this.prisma.$transaction(async (tx) => {
      const grant = await tx.tenantDiscount.findFirst({ where: { id, tenantId }, select: { source: true, usedPayments: true } });
      if (!grant) throw new AppError(HttpStatus.NOT_FOUND, 'DISCOUNT_NOT_FOUND', 'Ese descuento ya no está aplicado.');
      const pending = await tx.planChangeRequest.count({ where: { tenantId, tenantDiscountId: id, status: 'PENDING' } });
      const problem = removeDiscountProblem(grant, pending);
      if (problem) throw new AppError(HttpStatus.CONFLICT, 'DISCOUNT_IN_USE', problem);
      await tx.tenantDiscount.deleteMany({ where: { id, tenantId, usedPayments: 0 } });
    });
    return this.view(tenantId);
  }

  private async redeemReferral(tx: Tx, tenantId: string, referrerId: string) {
    const s = await tx.platformSettings.findUniqueOrThrow({ where: { id: 1 } });
    if (!s.referralEnabled) throw invalidCode();
    if (referrerId === tenantId) throw invalidCode('Ese es tu propio código: compártelo con otras tiendas.');
    if (!(await this.hasPaid(tx, referrerId))) throw invalidCode();
    if (await this.hasPaid(tx, tenantId)) throw invalidCode('Los códigos de invitación son para tiendas que todavía no pagaron un plan.');
    const updated = await tx.tenant.updateMany({ where: { id: tenantId, referredById: null }, data: { referredById: referrerId } });
    if (updated.count === 0) throw invalidCode('Ya usaste un código de invitación.');
    await tx.tenantDiscount.create({
      data: {
        tenantId,
        source: 'REFERRAL',
        referrerTenantId: referrerId,
        kind: s.referralDiscountKind,
        value: s.referralDiscountValue,
        paymentsLeft: s.referralPayments,
      },
    });
  }

  private async hasPaid(db: Tx, tenantId: string) {
    return (await db.subscriptionPeriod.count({ where: { tenantId, kind: { in: ['ACTIVATION', 'RENEWAL', 'PLAN_CHANGE'] } } })) > 0;
  }
}
