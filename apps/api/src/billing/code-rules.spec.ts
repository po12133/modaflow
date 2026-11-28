import { appliesToPlan, codeShapeProblem, giftOutcome, giftText, type GiftCode, type GiftSubscription } from './code-rules.js';

const now = new Date('2026-11-15T12:00:00.000Z');
const end = new Date('2026-12-01T12:00:00.000Z');
const paid: GiftSubscription = { effective: 'ACTIVE', planId: 'basico', planIsTrial: false, currentPeriodEnd: end, scheduledPlanId: null };
const days = (n: number): GiftCode => ({ type: 'FREE_DAYS', giftPlanId: null, giftDays: n, giftMonths: null });
const proMonth: GiftCode = { type: 'FREE_PLAN', giftPlanId: 'pro', giftDays: null, giftMonths: 1 };
const iso = (d: Date) => d.toISOString();

describe('code rules', () => {
  it('limits codes to the listed plans, or any plan when the list is empty', () => {
    expect(appliesToPlan([], 'pro')).toBe(true);
    expect(appliesToPlan(['basico', 'pro'], 'pro')).toBe(true);
    expect(appliesToPlan(['basico'], 'pro')).toBe(false);
  });

  it('adds free days after the running period, or from today once it expired', () => {
    const running = giftOutcome(paid, days(10), now);
    expect(running.ok && [iso(running.start), iso(running.end), running.planId]).toEqual([iso(end), '2026-12-11T12:00:00.000Z', 'basico']);
    const expired = giftOutcome({ ...paid, effective: 'EXPIRED' }, days(7), now);
    expect(expired.ok && [iso(expired.start), expired.status, expired.planId]).toEqual([iso(now), 'ACTIVE', 'basico']);
  });

  it('refuses free days on the trial plan, running or expired', () => {
    expect(giftOutcome({ ...paid, effective: 'TRIALING', planId: 'gratis', planIsTrial: true }, days(7), now).ok).toBe(false);
    expect(giftOutcome({ ...paid, effective: 'EXPIRED', planId: 'gratis', planIsTrial: true }, days(7), now).ok).toBe(false);
  });

  it('switches to the gifted plan right away during a trial or after expiry', () => {
    const r = giftOutcome({ ...paid, effective: 'TRIALING', planId: 'gratis', planIsTrial: true }, proMonth, now);
    expect(r.ok && [r.planId, r.switchNow, iso(r.end)]).toEqual(['pro', true, '2026-12-15T12:00:00.000Z']);
  });

  it('adds the gifted period after a running paid plan', () => {
    const same = giftOutcome({ ...paid, planId: 'pro' }, proMonth, now);
    expect(same.ok && [same.deferred, same.switchNow, iso(same.start)]).toEqual([false, false, iso(end)]);
    const other = giftOutcome(paid, proMonth, now);
    expect(other.ok && [other.deferred, iso(other.start), iso(other.end)]).toEqual([true, iso(end), '2027-01-01T12:00:00.000Z']);
  });

  it('refuses gifts that clash with another scheduled plan or an inactive shop', () => {
    expect(giftOutcome({ ...paid, scheduledPlanId: 'premium' }, proMonth, now).ok).toBe(false);
    expect(giftOutcome({ ...paid, effective: 'SUSPENDED' }, days(5), now).ok).toBe(false);
  });

  it('describes the gift for shops and the panel', () => {
    expect(giftText({ giftDays: 10, giftMonths: null, giftPlanName: null })).toBe('10 días gratis en tu plan');
    expect(giftText({ giftDays: null, giftMonths: 1, giftPlanName: 'Pro' })).toBe('1 mes gratis del plan Pro');
    expect(giftText({ giftDays: 1, giftMonths: null, giftPlanName: 'Básico' })).toBe('1 día gratis del plan Básico');
  });

  it('checks the fields each code type needs', () => {
    expect(codeShapeProblem({ type: 'DISCOUNT', kind: 'PERCENT', value: 20 })).toBeNull();
    expect(codeShapeProblem({ type: 'DISCOUNT', kind: 'PERCENT', value: 120 })?.field).toBe('value');
    expect(codeShapeProblem({ type: 'FREE_DAYS', giftDays: 15 })).toBeNull();
    expect(codeShapeProblem({ type: 'FREE_DAYS' })?.field).toBe('giftDays');
    expect(codeShapeProblem({ type: 'FREE_PLAN', giftPlanId: 'pro', giftMonths: 1 })).toBeNull();
    expect(codeShapeProblem({ type: 'FREE_PLAN', giftPlanId: 'pro', giftMonths: 1, giftDays: 5 })?.field).toBe('giftDays');
    expect(codeShapeProblem({ type: 'FREE_PLAN', giftDays: 5 })?.field).toBe('giftPlanId');
  });

  it('checks commission data on discount codes only', () => {
    expect(codeShapeProblem({ type: 'DISCOUNT', kind: 'PERCENT', value: 20, commissionPercent: 10, commissionPayee: '@ana.moda' })).toBeNull();
    expect(codeShapeProblem({ type: 'DISCOUNT', kind: 'PERCENT', value: 20, commissionPercent: 10 })?.field).toBe('commissionPayee');
    expect(codeShapeProblem({ type: 'DISCOUNT', kind: 'PERCENT', value: 20, commissionPercent: 150, commissionPayee: '@ana' })?.field).toBe(
      'commissionPercent',
    );
    expect(codeShapeProblem({ type: 'FREE_DAYS', giftDays: 5, commissionPercent: 10, commissionPayee: '@ana' })?.field).toBe('commissionPercent');
  });

  it('keeps free days for after the first payment of a direct purchase', () => {
    const waiting: GiftSubscription = { ...paid, effective: 'PENDING_PAYMENT' };
    expect(giftOutcome(waiting, days(15), end)).toMatchObject({ ok: false });
    expect(giftOutcome(waiting, proMonth, end)).toMatchObject({ ok: true, planId: 'pro', switchNow: true, status: 'ACTIVE' });
  });
});
