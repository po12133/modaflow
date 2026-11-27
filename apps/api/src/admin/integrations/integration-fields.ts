import { AI_MODELS_BY_PROVIDER, AI_PROVIDER_OPTIONS, type ModelOption } from '../../integrations/ai-providers.js';
import type { IntegrationEnv, IntegrationRow, IntegrationSection } from '../../integrations/integration-config.js';
import { GARMENT_SYSTEM_PROMPT, GARMENT_USER_PROMPT } from '../../ai/garment-prompt.js';

type RowKey = keyof IntegrationRow;
type EnvKey = keyof IntegrationEnv;

export interface SecretField {
  enc: RowKey;
  hint: RowKey;
  env: EnvKey;
}

export interface PlainField {
  column: RowKey;
  env?: EnvKey;
  defaultValue?: string;
  options?: ModelOption[];
  optionGroups?: Record<string, ModelOption[]>;
}

export interface SectionFields {
  plain: Record<string, PlainField>;
  secrets: Record<string, SecretField>;
}

export const SECTION_FIELDS: Record<IntegrationSection, SectionFields> = {
  storage: {
    plain: {
      s3Endpoint: { column: 's3Endpoint', env: 'S3_ENDPOINT' },
      s3PublicEndpoint: { column: 's3PublicEndpoint', env: 'S3_PUBLIC_ENDPOINT' },
      s3Region: { column: 's3Region', env: 'S3_REGION' },
      s3Bucket: { column: 's3Bucket', env: 'S3_BUCKET' },
      s3KeyPrefix: { column: 's3KeyPrefix', env: 'S3_KEY_PREFIX' },
      s3PublicUrls: { column: 's3PublicUrls', env: 'S3_PUBLIC_URLS' },
    },
    secrets: {
      s3AccessKeyId: { enc: 's3AccessKeyIdEnc', hint: 's3AccessKeyIdHint', env: 'S3_ACCESS_KEY_ID' },
      s3SecretAccessKey: { enc: 's3SecretAccessKeyEnc', hint: 's3SecretAccessKeyHint', env: 'S3_SECRET_ACCESS_KEY' },
    },
  },
  ai: {
    plain: {
      aiProvider: { column: 'aiProvider', env: 'AI_PROVIDER', options: AI_PROVIDER_OPTIONS },
      anthropicModel: { column: 'anthropicModel', env: 'ANTHROPIC_MODEL', optionGroups: AI_MODELS_BY_PROVIDER },
      aiSystemPrompt: { column: 'aiSystemPrompt', defaultValue: GARMENT_SYSTEM_PROMPT },
      aiUserPrompt: { column: 'aiUserPrompt', defaultValue: GARMENT_USER_PROMPT },
    },
    secrets: {
      anthropicApiKey: { enc: 'anthropicApiKeyEnc', hint: 'anthropicApiKeyHint', env: 'ANTHROPIC_API_KEY' },
      teamsocloApiKey: { enc: 'teamsocloApiKeyEnc', hint: 'teamsocloApiKeyHint', env: 'TEAMSOCLO_API_KEY' },
    },
  },
  email: {
    plain: {
      smtpHost: { column: 'smtpHost', env: 'SMTP_HOST' },
      smtpPort: { column: 'smtpPort', env: 'SMTP_PORT' },
      smtpSecure: { column: 'smtpSecure', env: 'SMTP_SECURE' },
      smtpUser: { column: 'smtpUser', env: 'SMTP_USER' },
      smtpFromEmail: { column: 'smtpFromEmail', env: 'SMTP_FROM_EMAIL' },
      smtpFromName: { column: 'smtpFromName', env: 'SMTP_FROM_NAME' },
    },
    secrets: { smtpPassword: { enc: 'smtpPasswordEnc', hint: 'smtpPasswordHint', env: 'SMTP_PASSWORD' } },
  },
  push: {
    plain: {
      firebaseProjectId: { column: 'firebaseProjectId', env: 'FIREBASE_PROJECT_ID' },
      firebaseApiKey: { column: 'firebaseApiKey', env: 'FIREBASE_API_KEY' },
      firebaseSenderId: { column: 'firebaseSenderId', env: 'FIREBASE_SENDER_ID' },
      firebaseAppId: { column: 'firebaseAppId', env: 'FIREBASE_APP_ID' },
      firebaseVapidKey: { column: 'firebaseVapidKey', env: 'FIREBASE_VAPID_KEY' },
    },
    secrets: { firebaseServiceAccount: { enc: 'firebaseServiceAccountEnc', hint: 'firebaseServiceAccountHint', env: 'FIREBASE_SERVICE_ACCOUNT' } },
  },
};

export type FieldSource = 'panel' | 'env' | 'default' | 'none';
type Plain = string | number | boolean | null;

function fieldSource(value: Plain, envValue: Plain, f: PlainField): FieldSource {
  if (value !== null) return 'panel';
  if (envValue !== null && envValue !== '') return 'env';
  return f.defaultValue !== undefined ? 'default' : 'none';
}

export function storedValue(f: PlainField, value: unknown): unknown {
  return value === '' || (f.defaultValue !== undefined && value === f.defaultValue) ? null : value;
}

export function describeSection(section: IntegrationSection, row: IntegrationRow | null, env: IntegrationEnv, readable: (blob: string) => boolean) {
  const { plain, secrets } = SECTION_FIELDS[section];
  const fields = Object.fromEntries(
    Object.entries(plain).map(([name, f]) => {
      const value = (row?.[f.column] ?? null) as Plain;
      const envValue = (f.env ? (env[f.env] ?? null) : null) as Plain;
      return [
        name,
        {
          value,
          envValue,
          source: fieldSource(value, envValue, f),
          ...(f.defaultValue !== undefined && { defaultValue: f.defaultValue }),
          ...(f.options && { options: f.options }),
          ...(f.optionGroups && { optionGroups: f.optionGroups }),
        },
      ];
    }),
  );
  const secretFields = Object.fromEntries(
    Object.entries(secrets).map(([name, f]) => {
      const blob = row?.[f.enc] as string | null | undefined;
      const source: FieldSource = blob ? 'panel' : env[f.env] ? 'env' : 'none';
      return [
        name,
        { configured: source !== 'none', source, hint: blob ? ((row?.[f.hint] as string | null) ?? null) : null, unreadable: blob ? !readable(blob) : false },
      ];
    }),
  );
  return { fields, secrets: secretFields };
}

export function sectionColumns(section: IntegrationSection): RowKey[] {
  const { plain, secrets } = SECTION_FIELDS[section];
  return [...Object.values(plain).map((f) => f.column), ...Object.values(secrets).flatMap((f) => [f.enc, f.hint])];
}
