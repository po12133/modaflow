import { pick, type SecretReader } from './config-values.js';
import type { IntegrationEnv, IntegrationRow } from './integration-config.js';

export interface PushClientConfig {
  apiKey: string;
  projectId: string;
  messagingSenderId: string;
  appId: string;
  vapidKey: string;
}

export interface ServiceAccount {
  projectId: string;
  clientEmail: string;
  privateKey: string;
}

export interface PushConfig {
  client: PushClientConfig;
  serviceAccount: ServiceAccount;
}

export function parseServiceAccount(json: string | undefined): ServiceAccount | null {
  if (!json) return null;
  try {
    const raw = JSON.parse(json) as Record<string, unknown>;
    const projectId = raw['project_id'];
    const clientEmail = raw['client_email'];
    const privateKey = raw['private_key'];
    if (typeof projectId !== 'string' || typeof clientEmail !== 'string' || typeof privateKey !== 'string') return null;
    return { projectId, clientEmail, privateKey };
  } catch {
    return null;
  }
}

export function resolvePush(row: IntegrationRow | null, env: IntegrationEnv, secret: SecretReader): PushConfig | null {
  const serviceAccount = parseServiceAccount(secret(row?.firebaseServiceAccountEnc, env.FIREBASE_SERVICE_ACCOUNT));
  const apiKey = pick(row?.firebaseApiKey, env.FIREBASE_API_KEY);
  const projectId = pick(row?.firebaseProjectId, env.FIREBASE_PROJECT_ID) ?? serviceAccount?.projectId;
  const messagingSenderId = pick(row?.firebaseSenderId, env.FIREBASE_SENDER_ID);
  const appId = pick(row?.firebaseAppId, env.FIREBASE_APP_ID);
  const vapidKey = pick(row?.firebaseVapidKey, env.FIREBASE_VAPID_KEY);
  if (!serviceAccount || !apiKey || !projectId || !messagingSenderId || !appId || !vapidKey) return null;
  return { client: { apiKey, projectId, messagingSenderId, appId, vapidKey }, serviceAccount };
}
