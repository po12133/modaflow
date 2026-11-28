import { bestQuote, discountCents, type DiscountCandidate, type Quote } from './discount-rules.js';

/** How a shop picks the discount of a payment: none, a scheduled promotion or one of its own coupons. */
export const DISCOUNT_CHOICE_PATTERN = /^(none|promo:[0-9a-f-]{36}|grant:[0-9a-f-]{36})$/;

export const candidateKey = (c: Pick<DiscountCandidate, 'planDiscountId' | 'tenantDiscountId'>): string =>
  c.planDiscountId ? `promo:${c.planDiscountId}` : `grant:${c.tenantDiscountId ?? ''}`;

/** Without a choice the largest discount wins; an unknown choice returns null. */
export function chosenQuote(priceCents: number, candidates: DiscountCandidate[], choice?: string): Quote | null {
  if (!choice) return bestQuote(priceCents, candidates);
  if (choice === 'none') return { listCents: priceCents, amountCents: priceCents, discount: null };
  const picked = candidates.find((c) => candidateKey(c) === choice);
  if (!picked) return null;
  const cents = discountCents(priceCents, picked);
  if (cents <= 0) return { listCents: priceCents, amountCents: priceCents, discount: null };
  return { listCents: priceCents, amountCents: priceCents - cents, discount: { ...picked, cents } };
}
