export const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
export const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const ISSUERS = new Set(['https://accounts.google.com', 'accounts.google.com']);

export interface GoogleClient {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}

export interface GoogleStart {
  state: string;
  nonce: string;
  codeChallenge: string;
}

export function googleAuthUrl(client: GoogleClient, start: GoogleStart): string {
  const params = new URLSearchParams({
    client_id: client.clientId,
    redirect_uri: client.redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    state: start.state,
    nonce: start.nonce,
    code_challenge: start.codeChallenge,
    code_challenge_method: 'S256',
    prompt: 'select_account',
  });
  return `${GOOGLE_AUTH_URL}?${params.toString()}`;
}

export interface GoogleIdentity {
  sub: string;
  email: string;
  name: string;
}

function decodePayload(idToken: string): Record<string, unknown> | null {
  const part = idToken.split('.')[1];
  if (!part) return null;
  try {
    const value: unknown = JSON.parse(Buffer.from(part, 'base64url').toString('utf8'));
    return value && typeof value === 'object' ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export function displayName(name: unknown, email: string): string {
  const clean = typeof name === 'string' ? name.trim().slice(0, 120) : '';
  if (clean.length >= 2) return clean;
  const local = email.split('@')[0] ?? '';
  return local.length >= 2 ? local.slice(0, 120) : 'Mi tienda';
}

export function parseIdToken(idToken: string, expected: { clientId: string; nonce: string; now: Date }): GoogleIdentity | null {
  const p = decodePayload(idToken);
  if (!p) return null;
  const audience = Array.isArray(p['aud']) ? p['aud'] : [p['aud']];
  const exp = typeof p['exp'] === 'number' ? p['exp'] * 1000 : 0;
  const email = typeof p['email'] === 'string' ? p['email'].trim().toLowerCase() : '';
  const verified = p['email_verified'] === true || p['email_verified'] === 'true';
  if (!ISSUERS.has(String(p['iss'])) || !audience.includes(expected.clientId)) return null;
  if (exp <= expected.now.getTime() || p['nonce'] !== expected.nonce) return null;
  if (typeof p['sub'] !== 'string' || !p['sub'] || !email || !verified) return null;
  return { sub: p['sub'], email, name: displayName(p['name'], email) };
}

export async function exchangeCode(client: GoogleClient, code: string, codeVerifier: string): Promise<string | null> {
  const body = new URLSearchParams({
    code,
    code_verifier: codeVerifier,
    client_id: client.clientId,
    client_secret: client.clientSecret,
    redirect_uri: client.redirectUri,
    grant_type: 'authorization_code',
  });
  const response = await fetch(GOOGLE_TOKEN_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded', accept: 'application/json' },
    body,
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) return null;
  const data = (await response.json()) as { id_token?: unknown };
  return typeof data.id_token === 'string' ? data.id_token : null;
}
