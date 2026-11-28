import { HttpStatus } from '@nestjs/common';
import { AppError } from '../common/app-error.js';
import type { Prisma } from '../generated/prisma/client.js';
import { chosenQuote } from './discount-choice.js';
import { grantApplies, unusedPromotions, type DiscountCandidate, type Quote } from './discount-rules.js';
import { hasPaidPlan } from './paid-history.js';

type Db = Prisma.TransactionClient;

export interface QuotedVersion {
  id: string;
  planId: string;
  priceCents: number;
  supersededAt: Date | null;
}

export const REFERRAL_LABEL = 'Descuento por invitación';
export const codeLabel = (code: string) => `Código ${code}`;

const GRANT_SELECT = { id: true, source: true, kind: true, value: true, planIds: true, paymentsLeft: true, discountCode: { select: { code: true } } } as const;
type GrantRow = Prisma.TenantDiscountGetPayload<{ select: typeof GRANT_SELECT }>;

/** What a shop can use across plans: its coupons, and scheduled promotions only before its first paid plan. */
export interface DiscountContext {
  tenantId: string;
  firstPurchase: boolean;
  grants: GrantRow[];
}

export async function discountContext(db: Db, tenantId: string): Promise<DiscountContext> {
  const [paid, grants] = await Promise.all([hasPaidPlan(db, tenantId), db.tenantDiscount.findMany({ where: { tenantId }, select: GRANT_SELECT })]);
  return { tenantId, firstPurchase: !paid, grants };
}

async function usedPromotionGroups(db: Db, tenantId: string, rows: { groupId: string }[]): Promise<Set<string>> {
  if (rows.length === 0) return new Set();
  const used = await db.planChangeRequest.findMany({
    where: {
      tenantId,
      OR: [{ status: 'APPROVED' }, { status: 'PENDING', submittedAt: { not: null } }],
      planDiscount: { groupId: { in: rows.map((r) => r.groupId) } },
    },
    select: { planDiscount: { select: { groupId: true } } },
  });
  return new Set(used.flatMap((u) => (u.planDiscount ? [u.planDiscount.groupId] : [])));
}

async function scheduledFor(db: Db, ctx: DiscountContext, version: QuotedVersion, today: string): Promise<DiscountCandidate[]> {
  if (!ctx.firstPurchase || version.supersededAt) return [];
  const day = new Date(`${today}T00:00:00Z`);
  const promotions = await db.planDiscount.findMany({
    where: { planVersionId: version.id, canceledAt: null, startsOn: { lte: day }, endsOn: { gte: day } },
    select: { id: true, groupId: true, kind: true, value: true, label: true },
  });
  return unusedPromotions(promotions, await usedPromotionGroups(db, ctx.tenantId, promotions)).map((d) => ({
    source: 'SCHEDULED' as const,
    kind: d.kind,
    value: d.value,
    label: d.label,
    planDiscountId: d.id,
  }));
}

/** Every discount the shop may apply to this plan version today. */
export async function candidatesFor(db: Db, ctx: DiscountContext, version: QuotedVersion, today: string): Promise<DiscountCandidate[]> {
  const coupons = ctx.grants
    .filter((g) => grantApplies(g, version.planId))
    .map((g) => ({
      source: g.source,
      kind: g.kind,
      value: g.value,
      label: g.discountCode ? codeLabel(g.discountCode.code) : REFERRAL_LABEL,
      tenantDiscountId: g.id,
    }));
  return [...(await scheduledFor(db, ctx, version, today)), ...coupons];
}

/** Price to charge for a version today, with the discount the shop chose (the largest when it did not choose). */
export async function quoteFor(db: Db, tenantId: string, version: QuotedVersion, today: string, choice?: string): Promise<Quote> {
  const candidates = await candidatesFor(db, await discountContext(db, tenantId), version, today);
  const quote = chosenQuote(version.priceCents, candidates, choice);
  if (!quote) throw new AppError(HttpStatus.BAD_REQUEST, 'DISCOUNT_NOT_AVAILABLE', 'Ese descuento ya no está disponible para este plan.');
  return quote;
}
