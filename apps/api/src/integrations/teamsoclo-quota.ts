export interface GatewayQuota {
  granted: number;
  used: number;
  available: number;
  expiresAt: Date | null;
}

interface UsageTokenResponse {
  data?: { total_granted?: unknown; total_used?: unknown; total_available?: unknown; expires_at?: unknown; unlimited_quota?: unknown };
}

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

export function parseGatewayQuota(body: unknown): GatewayQuota | null {
  const d = (body as UsageTokenResponse | null)?.data;
  const granted = num(d?.total_granted);
  const used = num(d?.total_used);
  if (!d || d.unlimited_quota === true || granted === null || used === null || granted <= 0) return null;
  const expires = num(d.expires_at);
  return {
    granted,
    used,
    available: num(d.total_available) ?? Math.max(0, granted - used),
    expiresAt: expires && expires > 0 ? new Date(expires * 1000) : null,
  };
}

export async function fetchGatewayQuota(baseUrl: string, apiKey: string, timeoutMs = 10_000): Promise<GatewayQuota | null> {
  try {
    const res = await fetch(`${baseUrl.replace(/\/+$/, '')}/api/usage/token`, {
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(timeoutMs),
    });
    return res.ok ? parseGatewayQuota(await res.json()) : null;
  } catch {
    return null;
  }
}
