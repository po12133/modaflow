import { DEMO_DAILY_QUOTAS, dailyLimitMessage, isRestricted, quotaApplies, quotaExceeded } from './demo-rules.js';

describe('demo rules', () => {
  it('restricts account and billing actions in any demo mode', () => {
    expect(isRestricted(null)).toBe(false);
    expect(isRestricted('PREPARING')).toBe(true);
    expect(isRestricted('LIVE')).toBe(true);
  });

  it('applies daily quotas only to the live demo', () => {
    expect(quotaApplies(null)).toBe(false);
    expect(quotaApplies('PREPARING')).toBe(false);
    expect(quotaApplies('LIVE')).toBe(true);
  });

  it('allows 20 products per day', () => {
    expect(DEMO_DAILY_QUOTAS.products).toBe(20);
    expect(quotaExceeded('products', 19)).toBe(false);
    expect(quotaExceeded('products', 20)).toBe(true);
  });

  it('explains the daily limit', () => {
    expect(dailyLimitMessage('products')).toContain('20 productos nuevos por día');
  });
});
