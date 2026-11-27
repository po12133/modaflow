import { displayName, googleAuthUrl, parseIdToken } from './google-oauth.js';

const encode = (payload: Record<string, unknown>) => `h.${Buffer.from(JSON.stringify(payload)).toString('base64url')}.s`;

describe('Google OAuth helpers', () => {
  const now = new Date('2026-11-25T12:00:00Z');
  const expected = { clientId: 'cid.apps.googleusercontent.com', nonce: 'nonce-1234567890abcd', now };
  const valid = {
    iss: 'https://accounts.google.com',
    aud: expected.clientId,
    exp: now.getTime() / 1000 + 300,
    nonce: expected.nonce,
    sub: '1098',
    email: 'Carla@Gmail.com',
    email_verified: true,
    name: 'Carla Méndez',
  };

  it('reads a valid token', () => {
    expect(parseIdToken(encode(valid), expected)).toEqual({ sub: '1098', email: 'carla@gmail.com', name: 'Carla Méndez' });
  });

  it.each([
    ['another audience', { aud: 'otro' }],
    ['another issuer', { iss: 'https://evil.example' }],
    ['an expired token', { exp: now.getTime() / 1000 - 1 }],
    ['a different nonce', { nonce: 'x' }],
    ['an unverified email', { email_verified: false }],
  ])('rejects %s', (_label, patch) => {
    expect(parseIdToken(encode({ ...valid, ...patch }), expected)).toBeNull();
  });

  it('rejects malformed tokens', () => {
    expect(parseIdToken('not-a-jwt', expected)).toBeNull();
  });

  it('falls back to the email when Google sends no name', () => {
    expect(displayName(undefined, 'tienda.luna@gmail.com')).toBe('tienda.luna');
  });

  it('builds the consent URL with PKCE', () => {
    const url = new URL(
      googleAuthUrl(
        { clientId: 'cid', clientSecret: 's', redirectUri: 'http://localhost:3000/auth/google/callback' },
        { state: 'st', nonce: 'no', codeChallenge: 'ch' },
      ),
    );
    expect(url.searchParams.get('code_challenge_method')).toBe('S256');
    expect(url.searchParams.get('scope')).toBe('openid email profile');
    expect(url.searchParams.has('client_secret')).toBe(false);
  });
});
