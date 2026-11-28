import { Injectable } from '@nestjs/common';
import { DEFAULT_TIMEZONE, formatLocalDate, localDateOf } from '../common/zoned-time.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { candidateKey } from './discount-choice.js';
import { candidatesFor, discountContext } from './discount-quote.js';
import { bestQuote, discountCents, termsText } from './discount-rules.js';
import { chargeableVersion, latestVersion } from './plan-versions.js';

const money = (cents: number) => (cents / 100).toFixed(2);

@Injectable()
export class DiscountOptionsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Discounts the shop can pick for each payable plan, with the amount each one leaves. */
  async forPlans(tenantId: string) {
    const today = formatLocalDate(localDateOf(new Date(), DEFAULT_TIMEZONE));
    const [plans, sub, ctx] = await Promise.all([
      this.prisma.plan.findMany({
        where: { isActive: true, isTrial: false, priceCents: { gt: 0 } },
        orderBy: { sortOrder: 'asc' },
        select: { id: true, code: true },
      }),
      this.prisma.subscription.findUnique({ where: { tenantId }, select: { planVersion: true } }),
      discountContext(this.prisma, tenantId),
    ]);
    return Promise.all(
      plans.map(async (plan) => {
        const version = chargeableVersion(sub?.planVersion ?? null, plan.id, await latestVersion(this.prisma, plan.id), today);
        const candidates = await candidatesFor(this.prisma, ctx, version, today);
        const best = bestQuote(version.priceCents, candidates).discount;
        const options = candidates
          .map((c) => ({ c, cents: discountCents(version.priceCents, c) }))
          .filter(({ cents }) => cents > 0)
          .map(({ c, cents }) => ({ key: candidateKey(c), label: c.label, terms: termsText(c), amount: money(version.priceCents - cents) }));
        return { planCode: plan.code, listAmount: money(version.priceCents), options, best: best ? candidateKey(best) : null };
      }),
    );
  }
}
