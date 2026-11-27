import { parseGatewayQuota } from './teamsoclo-quota.js';

describe('gateway quota', () => {
  it('reads granted, used and expiry from the usage endpoint', () => {
    expect(
      parseGatewayQuota({
        code: true,
        data: { total_granted: 150_000_000, total_used: 312_297, total_available: 149_687_703, expires_at: 1_797_866_126, unlimited_quota: false },
      }),
    ).toEqual({
      granted: 150_000_000,
      used: 312_297,
      available: 149_687_703,
      expiresAt: new Date(1_797_866_126_000),
    });
  });

  it('ignores unlimited keys and unexpected bodies', () => {
    expect(parseGatewayQuota({ data: { total_granted: 1, total_used: 0, unlimited_quota: true } })).toBeNull();
    expect(parseGatewayQuota({ error: 'nope' })).toBeNull();
    expect(parseGatewayQuota(null)).toBeNull();
  });
});
