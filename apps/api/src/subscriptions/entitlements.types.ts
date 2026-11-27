import type { BillingPeriod, SubscriptionStatus, UsagePeriod } from '../generated/prisma/enums.js';
import type { FeatureKey } from './entitlement-rules.js';

export interface LimitUsage {
  limit: number;
  used: number;
}

export interface Entitlements {
  plan: {
    id: string;
    code: string;
    name: string;
    isTrial: boolean;
    priceCents: number;
    billingPeriod: BillingPeriod;
  };
  /** Set when the subscriber is on an older plan version than the one offered today. */
  pricing: { listPriceCents: number; keepsPriceUntil: string | null; ended: boolean } | null;
  /** Cheaper plan that replaces the current one when its paid period ends. */
  scheduledChange: { code: string; name: string; maxProducts: number; from: Date; paid: boolean } | null;
  status: SubscriptionStatus;
  isOperational: boolean;
  startedAt: Date;
  expiresAt: Date;
  daysRemaining: number;
  dataRetentionUntil: Date | null;
  limits: {
    products: LimitUsage;
    aiAnalyses: LimitUsage & { period: UsagePeriod; periodStart: Date; periodEnd: Date };
    users: LimitUsage;
    branches: LimitUsage;
  };
  features: Record<FeatureKey, boolean>;
}
