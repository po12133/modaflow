import { HttpStatus, Injectable } from '@nestjs/common';
import { AppError } from '../common/app-error.js';
import { DEFAULT_TIMEZONE, formatLocalDate, localDateOf } from '../common/zoned-time.js';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { codeLabel, REFERRAL_LABEL } from './discount-quote.js';
import { codeProblem, normalizeCode, termsText } from './discount-rules.js';

type Tx = Prisma.TransactionClient;
const invalid = (message = 'Ese código no existe o no está disponible.') => new AppError(HttpStatus.BAD_REQUEST, 'DISCOUNT_CODE_INVALID', message);

@Injectable()
export class DiscountsService {
  constructor(private readonly prisma: PrismaService) {}

  async view(tenantId: string) {
    const [tenant, settings, grants, invited, rewarded, paid] = await Promise.all([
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
          paymentsLeft: true,
          usedPayments: true,
          createdAt: true,
          plan: { select: { name: true } },
          discountCode: { select: { code: true, description: true } },
        },
      }),
      this.prisma.tenant.count({ where: { referredById: tenantId } }),
      this.prisma.tenantDiscount.count({ where: { referrerTenantId: tenantId, referrerRewardedAt: { not: null }, referrerRewardDays: { gt: 0 } } }),
      this.hasPaid(this.prisma, tenantId),
    ]);
    const referral = settings.referralEnabled
      ? {
          code: tenant.referralCode,
          discount: termsText({ kind: settings.referralDiscountKind, value: settings.referralDiscountValue }),
          payments: settings.referralPayments,
          rewardDays: settings.referralRewardDays,
          invited,
          rewarded,
        }
      : null;
    return {
      referral,
      canUseReferral: settings.referralEnabled && !tenant.referredById && !paid,
      grants: grants.map(({ discountCode, plan, ...g }) => ({
        ...g,
        label: discountCode ? codeLabel(discountCode.code) : REFERRAL_LABEL,
        description: discountCode?.description ?? null,
        terms: termsText(g),
        planName: plan?.name ?? null,
      })),
    };
  }

  async redeem(tenantId: string, raw: string) {
    const code = normalizeCode(raw);
    const today = formatLocalDate(localDateOf(new Date(), DEFAULT_TIMEZONE));
    try {
      await this.prisma.$transaction(async (tx) => {
        const discount = await tx.discountCode.findUnique({ where: { code } });
        if (discount) return this.redeemCode(tx, tenantId, discount, today);
        const referrer = await tx.tenant.findUnique({ where: { referralCode: code }, select: { id: true } });
        if (referrer) return this.redeemReferral(tx, tenantId, referrer.id);
        throw invalid();
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') throw invalid('Ya usaste este código.');
      throw error;
    }
    return this.view(tenantId);
  }

  private async redeemCode(tx: Tx, tenantId: string, d: Prisma.DiscountCodeGetPayload<object>, today: string) {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${d.id}))`;
    if (await tx.tenantDiscount.findFirst({ where: { tenantId, discountCodeId: d.id }, select: { id: true } })) throw invalid('Ya usaste este código.');
    const problem = codeProblem(d, await tx.tenantDiscount.count({ where: { discountCodeId: d.id } }), today);
    if (problem) throw invalid(problem);
    await tx.tenantDiscount.create({
      data: { tenantId, source: 'CODE', discountCodeId: d.id, kind: d.kind, value: d.value, planId: d.planId, paymentsLeft: d.maxPayments },
    });
  }

  private async redeemReferral(tx: Tx, tenantId: string, referrerId: string) {
    const s = await tx.platformSettings.findUniqueOrThrow({ where: { id: 1 } });
    if (!s.referralEnabled) throw invalid();
    if (referrerId === tenantId) throw invalid('Ese es tu propio código: compártelo con otras tiendas.');
    if (await this.hasPaid(tx, tenantId)) throw invalid('Los códigos de invitación son para tiendas que todavía no pagaron un plan.');
    const updated = await tx.tenant.updateMany({ where: { id: tenantId, referredById: null }, data: { referredById: referrerId } });
    if (updated.count === 0) throw invalid('Ya usaste un código de invitación.');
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
