import { chargeableVersion, isHonored, minimumHonorDate, nextVersionNumber, versionCode, versionPricing } from './plan-versions.js';

const day = (v: string) => new Date(`${v}T00:00:00Z`);
const v = (id: string, planId: string, supersededAt: Date | null, honoredUntil: Date | null) => ({ id, planId, supersededAt, honoredUntil });

describe('plan versions', () => {
  it('builds the internal version code', () => {
    expect(versionCode('basico', 3)).toBe('BASICO-V3');
    expect(versionCode('pro', 0.2)).toBe('PRO-V0.2');
    expect(nextVersionNumber(null)).toBe(1);
    expect(nextVersionNumber(1)).toBe(2);
    expect(nextVersionNumber(0.3)).toBe(1);
  });

  it('keeps a replaced price forever, until its last day, or not at all once past', () => {
    expect(isHonored(v('a', 'p', null, null), '2027-01-01')).toBe(true);
    expect(isHonored(v('a', 'p', day('2026-11-01'), null), '2030-01-01')).toBe(true);
    expect(isHonored(v('a', 'p', day('2026-11-01'), day('2026-12-31')), '2026-12-31')).toBe(true);
    expect(isHonored(v('a', 'p', day('2026-11-01'), day('2026-12-31')), '2027-01-01')).toBe(false);
  });

  it('charges the subscriber version only when renewing the same plan while it is honored', () => {
    const latest = v('new', 'basico', null, null);
    const old = v('old', 'basico', day('2026-11-01'), day('2026-12-31'));
    expect(chargeableVersion(old, 'basico', latest, '2026-12-15').id).toBe('old');
    expect(chargeableVersion(old, 'basico', latest, '2027-01-02').id).toBe('new');
    expect(chargeableVersion(old, 'pro', v('pro-new', 'pro', null, null), '2026-12-15').id).toBe('pro-new');
    expect(chargeableVersion(null, 'basico', latest, '2026-12-15').id).toBe('new');
  });

  it('requires the configured notice and reports the subscriber pricing', () => {
    expect(minimumHonorDate('2026-11-24', 30)).toBe('2026-12-24');
    expect(versionPricing(v('a', 'p', null, null), 9900, '2026-11-24')).toBeNull();
    expect(versionPricing(v('a', 'p', day('2026-11-01'), day('2026-12-31')), 9900, '2026-11-24')).toEqual({
      listPriceCents: 9900,
      keepsPriceUntil: '2026-12-31',
      ended: false,
    });
  });
});
