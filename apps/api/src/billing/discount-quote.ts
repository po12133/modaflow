import type { Prisma } from '../generated/prisma/client.js';
import { bestQuote, grantApplies, unusedPromotions, type DiscountCandidate, type Quote } from './discount-rules.js';

type Db = Prisma.TransactionClient;

export interface QuotedVersion {
  id: string;
  planId: string;
  priceCents: number;
  supersededAt: Date | null;
}

export const REFERRAL_LABEL = 'Descuento por invitación';
export const codeLabel = (code: string) => `Código ${code}`;

/** Price to charge a shop for a version today: scheduled discounts only while the version is the current one. */
async function usedPromotionGroups(db: Db, tenantId: string, rows: { groupId: string }[]): Promise<Set<string>> {
  if (rows.length === 0) return new Set();
  const used = await db.planChangeRequest.findMany({
    where: { tenantId, status: { in: ['PENDING', 'APPROVED'] }, planDiscount: { groupId: { in: rows.map((r) => r.groupId) } } },
    select: { planDiscount: { select: { groupId: true } } },
  });
  return new Set(used.flatMap((u) => (u.planDiscount ? [u.planDiscount.groupId] : [])));
}

export async function quoteFor(db: Db, tenantId: string, version: QuotedVersion, today: string): Promise<Quote> {
  const day = new Date(`${today}T00:00:00Z`);
  const [promotions, grants] = await Promise.all([
    version.supersededAt
      ? Promise.resolve([])
      : db.planDiscount.findMany({
          where: { planVersionId: version.id, canceledAt: null, startsOn: { lte: day }, endsOn: { gte: day } },
          select: { id: true, groupId: true, kind: true, value: true, label: true },
        }),
    db.tenantDiscount.findMany({
      where: { tenantId, OR: [{ planIds: { isEmpty: true } }, { planIds: { has: version.planId } }] },
      select: { id: true, source: true, kind: true, value: true, planIds: true, paymentsLeft: true, discountCode: { select: { code: true } } },
    }),
  ]);
  const scheduled = unusedPromotions(promotions, await usedPromotionGroups(db, tenantId, promotions));
  const candidates: DiscountCandidate[] = [
    ...scheduled.map((d) => ({ source: 'SCHEDULED' as const, kind: d.kind, value: d.value, label: d.label, planDiscountId: d.id })),
    ...grants
      .filter((g) => grantApplies(g, version.planId))
      .map((g) => ({
        source: g.source,
        kind: g.kind,
        value: g.value,
        label: g.discountCode ? codeLabel(g.discountCode.code) : REFERRAL_LABEL,
        tenantDiscountId: g.id,
      })),
  ];
  return bestQuote(version.priceCents, candidates);
}
