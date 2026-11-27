import { activePackage, creditStatus } from './ai-credit-math.js';

describe('AI credit status', () => {
  it('keeps a Claude balance across loads until it is used up', () => {
    const s = creditStatus(
      'anthropic',
      [
        { serviceFrom: '2026-10-01', serviceTo: null, creditUsd: 50, paidBob: 350 },
        { serviceFrom: '2026-11-01', serviceTo: null, creditUsd: 50, paidBob: 350 },
      ],
      85,
      '2026-11-23',
    );
    expect(s).toMatchObject({
      mode: 'BALANCE',
      from: '2026-10-01',
      to: null,
      creditUsd: 100,
      remainingUsd: 15,
      percentLeft: 15,
      bobPerUsd: 7,
      consumedBob: 595,
      daysLeft: null,
      expired: false,
      low: true,
    });
  });

  it('measures a TeamSocLo package against what was really paid and its expiry', () => {
    const s = creditStatus('teamsoclo', [{ serviceFrom: '2026-11-01', serviceTo: '2026-11-30', creditUsd: 100, paidBob: 140 }], 30, '2026-11-23');
    expect(s).toMatchObject({ mode: 'PERIOD', remainingUsd: 70, percentLeft: 70, bobPerUsd: 1.4, consumedBob: 42, daysLeft: 7, expired: false, low: false });
    expect(creditStatus('teamsoclo', [{ serviceFrom: '2026-10-01', serviceTo: '2026-10-31', creditUsd: 100, paidBob: 140 }], 10, '2026-11-23')).toMatchObject({
      expired: true,
      low: false,
      daysLeft: -23,
    });
    expect(creditStatus('anthropic', [], 0, '2026-11-23')).toBeNull();
  });

  it('picks the package in force today, else the latest one already started', () => {
    const packages = [
      { serviceFrom: '2026-10-01', serviceTo: '2026-10-31' },
      { serviceFrom: '2026-11-01', serviceTo: '2026-11-30' },
      { serviceFrom: '2026-12-01', serviceTo: '2026-12-31' },
    ];
    expect(activePackage(packages, '2026-11-23')?.serviceFrom).toBe('2026-11-01');
    expect(activePackage(packages.slice(0, 1), '2026-11-23')?.serviceFrom).toBe('2026-10-01');
  });
});

describe('AI credit from the provider gateway', () => {
  it('uses the share used on the gateway and its expiry instead of the estimate', () => {
    const s = creditStatus('teamsoclo', [{ serviceFrom: '2026-11-21', serviceTo: '2026-12-21', creditUsd: 50, paidBob: 70 }], 0, '2026-11-23', [], {
      usedFraction: 312_297 / 150_000_000,
      expiresOn: '2026-12-21',
    });
    expect(s).toMatchObject({ source: 'GATEWAY', consumedUsd: 0.1041, remainingUsd: 49.8959, percentLeft: 99.8, to: '2026-12-21', daysLeft: 28 });
  });
});
