import { chargeDecision, changeDirection, daysLeft, proratedUpgradeCents } from './plan-change-rules.js';

const now = new Date('2026-11-15T12:00:00.000Z');
const ctx = { paidAndCurrent: true, currentPlanId: 'basico', currentMonthlyCents: 3000 };
const noSchedule = { scheduledPlanId: null, scheduledPaid: false };

describe('plan change rules', () => {
  it('classifies the target plan against the current paid plan', () => {
    expect(changeDirection(ctx, 'basico', 3000)).toBe('RENEWAL');
    expect(changeDirection(ctx, 'pro', 6000)).toBe('UPGRADE');
    expect(changeDirection({ ...ctx, currentPlanId: 'pro', currentMonthlyCents: 6000 }, 'basico', 3000)).toBe('DOWNGRADE');
    expect(changeDirection({ ...ctx, paidAndCurrent: false }, 'pro', 6000)).toBe('NEW');
  });

  it('charges the price difference for the days left, rounded to whole bolivianos', () => {
    const end = new Date('2026-12-05T12:00:00.000Z');
    expect(daysLeft(end, now)).toBe(20);
    expect(proratedUpgradeCents(3000, 6000, end, now)).toBe(2000);
    expect(proratedUpgradeCents(3000, 6000, new Date('2026-11-15T13:00:00.000Z'), now)).toBe(100);
    expect(daysLeft(new Date('2026-11-01T00:00:00.000Z'), now)).toBe(0);
  });

  it('only lets a cheaper plan be paid once it is scheduled', () => {
    expect(chargeDecision('UPGRADE', noSchedule, 'pro')).toEqual({ kind: 'PRORATED_UPGRADE' });
    expect(chargeDecision('DOWNGRADE', noSchedule, 'basico')).toEqual({ error: 'DOWNGRADE_NOT_SCHEDULED' });
    expect(chargeDecision('DOWNGRADE', { scheduledPlanId: 'basico', scheduledPaid: false }, 'basico')).toEqual({ kind: 'SCHEDULED_DOWNGRADE' });
    expect(chargeDecision('RENEWAL', noSchedule, 'pro')).toEqual({ kind: 'FULL' });
    expect(chargeDecision('NEW', noSchedule, 'pro')).toEqual({ kind: 'FULL' });
  });

  it('blocks other payments once the scheduled plan is already paid', () => {
    const paid = { scheduledPlanId: 'basico', scheduledPaid: true };
    expect(chargeDecision('RENEWAL', paid, 'pro')).toEqual({ error: 'PLAN_CHANGE_PREPAID' });
    expect(chargeDecision('DOWNGRADE', paid, 'basico')).toEqual({ kind: 'SCHEDULED_DOWNGRADE' });
  });
});
