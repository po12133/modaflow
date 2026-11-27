import { parseServiceAccount, resolvePush } from './push-config.js';

const SA = JSON.stringify({
  type: 'service_account',
  project_id: 'modaflow-app',
  client_email: 'push@modaflow-app.iam.gserviceaccount.com',
  private_key: '-----BEGIN PRIVATE KEY-----\nabc\n-----END PRIVATE KEY-----\n',
});
const read = (blob: string | null | undefined, fallback: string | undefined) => blob ?? fallback;

describe('push config', () => {
  it('reads the service account JSON and rejects incomplete files', () => {
    expect(parseServiceAccount(SA)).toMatchObject({ projectId: 'modaflow-app', clientEmail: 'push@modaflow-app.iam.gserviceaccount.com' });
    expect(parseServiceAccount('{"project_id":"x"}')).toBeNull();
    expect(parseServiceAccount('no es json')).toBeNull();
  });

  it('needs every client value and takes the project from the service account when missing', () => {
    const env = {
      FIREBASE_API_KEY: 'AIzaKey',
      FIREBASE_SENDER_ID: '1234567',
      FIREBASE_APP_ID: '1:1234567:web:abc',
      FIREBASE_VAPID_KEY: 'B'.repeat(80),
      FIREBASE_SERVICE_ACCOUNT: SA,
    };
    expect(resolvePush(null, env, read)?.client).toEqual({
      apiKey: 'AIzaKey',
      projectId: 'modaflow-app',
      messagingSenderId: '1234567',
      appId: '1:1234567:web:abc',
      vapidKey: 'B'.repeat(80),
    });
    expect(resolvePush(null, { ...env, FIREBASE_VAPID_KEY: undefined }, read)).toBeNull();
  });
});
