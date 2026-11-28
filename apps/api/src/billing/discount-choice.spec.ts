import { candidateKey, chosenQuote, DISCOUNT_CHOICE_PATTERN } from './discount-choice.js';
import type { DiscountCandidate } from './discount-rules.js';

const promoId = '11111111-1111-4111-8111-111111111111';
const grantId = '22222222-2222-4222-8222-222222222222';
const promo: DiscountCandidate = { source: 'SCHEDULED', kind: 'PERCENT', value: 25, label: 'Lanzamiento', planDiscountId: promoId };
const coupon: DiscountCandidate = { source: 'CODE', kind: 'PERCENT', value: 10, label: 'Código VERANO', tenantDiscountId: grantId };

describe('discount choice', () => {
  it('keys promotions and coupons apart', () => {
    expect(candidateKey(promo)).toBe(`promo:${promoId}`);
    expect(candidateKey(coupon)).toBe(`grant:${grantId}`);
    expect(DISCOUNT_CHOICE_PATTERN.test(`grant:${grantId}`)).toBe(true);
    expect(DISCOUNT_CHOICE_PATTERN.test('grant:abc')).toBe(false);
  });

  it('applies the largest discount when the shop does not choose', () => {
    expect(chosenQuote(6900, [promo, coupon])).toMatchObject({ amountCents: 5175, discount: { planDiscountId: promoId } });
  });

  it('applies the coupon the shop picked even if it is smaller', () => {
    expect(chosenQuote(6900, [promo, coupon], `grant:${grantId}`)).toMatchObject({ amountCents: 6210, discount: { tenantDiscountId: grantId } });
  });

  it('charges the full price without a discount', () => {
    expect(chosenQuote(6900, [promo, coupon], 'none')).toEqual({ listCents: 6900, amountCents: 6900, discount: null });
  });

  it('rejects a discount that does not apply', () => {
    expect(chosenQuote(6900, [coupon], `promo:${promoId}`)).toBeNull();
  });
});
