import {
  removeDiscountProblem,
  bestQuote,
  codeProblem,
  commissionCents,
  referralRewardDays,
  unusedPromotions,
  discountCents,
  grantApplies,
  inWindow,
  normalizeCode,
  termsText,
  validTerms,
} from './discount-rules.js';

const d = (v: string) => new Date(`${v}T00:00:00Z`);

describe('discount rules', () => {
  it('computes percent and fixed discounts, keeping a minimum charge', () => {
    expect(discountCents(6900, { kind: 'PERCENT', value: 20 })).toBe(1380);
    expect(discountCents(6900, { kind: 'AMOUNT', value: 1000 })).toBe(1000);
    expect(discountCents(6900, { kind: 'AMOUNT', value: 9000 })).toBe(6800);
    expect(discountCents(6900, { kind: 'PERCENT', value: 150 })).toBe(6800);
    expect(discountCents(69000, { kind: 'PERCENT', value: 150 })).toBe(68310);
    expect(discountCents(80, { kind: 'PERCENT', value: 50 })).toBe(0);
  });

  it('applies only the largest discount', () => {
    const q = bestQuote(6900, [
      { source: 'SCHEDULED', kind: 'PERCENT', value: 10, label: 'Promo' },
      { source: 'CODE', kind: 'AMOUNT', value: 1500, label: 'Código X' },
      { source: 'REFERRAL', kind: 'PERCENT', value: 20, label: 'Invitación' },
    ]);
    expect(q).toMatchObject({ listCents: 6900, amountCents: 5400, discount: { source: 'CODE', cents: 1500 } });
    expect(bestQuote(6900, [])).toEqual({ listCents: 6900, amountCents: 6900, discount: null });
  });

  it('checks date windows inclusively', () => {
    expect(inWindow({ startsOn: d('2026-12-01'), endsOn: d('2026-12-31') }, '2026-12-31')).toBe(true);
    expect(inWindow({ startsOn: d('2026-12-01'), endsOn: d('2026-12-31') }, '2026-11-30')).toBe(false);
    expect(inWindow({ startsOn: null, endsOn: null }, '2030-01-01')).toBe(true);
  });

  it('uses a grant only for its plan and while it has payments left', () => {
    expect(grantApplies({ planIds: [], paymentsLeft: null }, 'p')).toBe(true);
    expect(grantApplies({ planIds: ['q', 'p'], paymentsLeft: 1 }, 'p')).toBe(true);
    expect(grantApplies({ planIds: ['q'], paymentsLeft: 3 }, 'p')).toBe(false);
    expect(grantApplies({ planIds: ['p'], paymentsLeft: 0 }, 'p')).toBe(false);
  });

  it('explains why a code cannot be redeemed', () => {
    const code = { isActive: true, maxRedemptions: 2, startsOn: d('2026-12-01'), endsOn: d('2026-12-31') };
    expect(codeProblem(code, 0, '2026-12-10')).toBeNull();
    expect(codeProblem(code, 2, '2026-12-10')).toMatch(/límite/);
    expect(codeProblem(code, 0, '2027-01-01')).toMatch(/venció/);
    expect(codeProblem(code, 0, '2026-11-01')).toMatch(/desde/);
    expect(codeProblem({ ...code, isActive: false }, 0, '2026-12-10')).toMatch(/disponible/);
  });

  it('formats and validates terms', () => {
    expect(normalizeCode('  verano-26 ')).toBe('VERANO-26');
    expect(termsText({ kind: 'PERCENT', value: 15 })).toBe('15 %');
    expect(termsText({ kind: 'AMOUNT', value: 1050 })).toBe('Bs 10.50');
    expect(validTerms({ kind: 'PERCENT', value: 100 })).toMatch(/99/);
    expect(validTerms({ kind: 'AMOUNT', value: 0 })).toMatch(/mayor/);
    expect(validTerms({ kind: 'AMOUNT', value: 500 })).toBeNull();
  });

  it('drops promotions the shop already used on any plan', () => {
    const rows = [
      { id: 'a', groupId: 'g1' },
      { id: 'b', groupId: 'g1' },
      { id: 'c', groupId: 'g2' },
    ];
    expect(unusedPromotions(rows, new Set(['g1'])).map((r) => r.id)).toEqual(['c']);
    expect(unusedPromotions(rows, new Set())).toHaveLength(3);
  });

  it('rewards the inviting shop only on a paid plan', () => {
    expect(referralRewardDays(30, { planIsTrial: false, effective: 'ACTIVE' })).toBe(30);
    expect(referralRewardDays(30, { planIsTrial: false, effective: 'EXPIRED' })).toBe(30);
    expect(referralRewardDays(30, { planIsTrial: true, effective: 'TRIALING' })).toBe(0);
    expect(referralRewardDays(30, { planIsTrial: false, effective: 'SUSPENDED' })).toBe(0);
    expect(referralRewardDays(0, { planIsTrial: false, effective: 'ACTIVE' })).toBe(0);
  });

  it('computes the commission on the amount actually paid', () => {
    expect(commissionCents(3000, 10)).toBe(300);
    expect(commissionCents(2250, 15)).toBe(338);
    expect(commissionCents(0, 20)).toBe(0);
  });

  it('only removes unused discount codes without pending payments', () => {
    expect(removeDiscountProblem({ source: 'CODE', usedPayments: 0 }, 0)).toBeNull();
    expect(removeDiscountProblem({ source: 'REFERRAL', usedPayments: 0 }, 0)).toMatch(/Solo/);
    expect(removeDiscountProblem({ source: 'CODE', usedPayments: 1 }, 0)).toMatch(/ya se usó/);
    expect(removeDiscountProblem({ source: 'CODE', usedPayments: 0 }, 1)).toMatch(/pendiente/);
  });
});
