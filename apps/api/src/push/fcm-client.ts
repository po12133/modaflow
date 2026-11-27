import { createSign } from 'node:crypto';
import type { ServiceAccount } from '../integrations/integration-config.js';

const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const SCOPE = 'https://www.googleapis.com/auth/firebase.messaging';
const TIMEOUT_MS = 15_000;

export interface PushMessage {
  title: string;
  body: string;
  link: string | null;
}

export type SendOutcome = 'sent' | 'invalid-token' | 'failed';

export class FcmAuthError extends Error {}

const cache = new Map<string, { token: string; expiresAt: number }>();

function signedAssertion(sa: ServiceAccount): string {
  const now = Math.floor(Date.now() / 1000);
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const unsigned = `${encode({ alg: 'RS256', typ: 'JWT' })}.${encode({ iss: sa.clientEmail, scope: SCOPE, aud: TOKEN_URL, iat: now, exp: now + 3600 })}`;
  const signature = createSign('RSA-SHA256').update(unsigned).sign(sa.privateKey, 'base64url');
  return `${unsigned}.${signature}`;
}

export async function accessToken(sa: ServiceAccount): Promise<string> {
  const hit = cache.get(sa.clientEmail);
  if (hit && hit.expiresAt > Date.now() + 60_000) return hit.token;
  let assertion: string;
  try {
    assertion = signedAssertion(sa);
  } catch {
    throw new FcmAuthError('La llave privada de la cuenta de servicio no es válida.');
  }
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new FcmAuthError('Google rechazó la cuenta de servicio (¿la llave fue revocada o el JSON está incompleto?).');
  const body = (await res.json()) as { access_token: string; expires_in: number };
  cache.set(sa.clientEmail, { token: body.access_token, expiresAt: Date.now() + body.expires_in * 1000 });
  return body.access_token;
}

export async function sendToToken(
  projectId: string,
  bearer: string,
  token: string,
  message: PushMessage,
  validateOnly = false,
): Promise<{ outcome: SendOutcome; status: number }> {
  const res = await fetch(`https://fcm.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/messages:send`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${bearer}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      validate_only: validateOnly,
      message: {
        token,
        data: { title: message.title, body: message.body, link: message.link ?? '/dashboard/notificaciones' },
        webpush: { headers: { Urgency: 'high', TTL: '86400' } },
      },
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (res.ok) return { outcome: 'sent', status: res.status };
  const text = await res.text();
  const invalid = res.status === 404 || (res.status === 400 && /registration token|UNREGISTERED|INVALID_ARGUMENT/.test(text));
  return { outcome: invalid ? 'invalid-token' : 'failed', status: res.status };
}
