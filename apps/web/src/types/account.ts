import type { Paginated, SubscriptionStatus } from "@modaflow/ui/types/common";
import type { ApiErrorBody } from "@modaflow/ui/lib/api-error";
import type { FormState } from "@modaflow/ui/types/forms";

export type { ApiErrorBody, FormState, Paginated, SubscriptionStatus };

export type MembershipRole = "OWNER" | "ADMIN" | "SELLER";
export type UsagePeriod = "TOTAL" | "MONTHLY" | "DAILY";
export type DemoMode = "PREPARING" | "LIVE";

export interface DemoAccess {
  available: boolean;
  catalogSlug: string | null;
}
export type CatalogAccess = "NONE" | "TEMPORARY" | "FULL";

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  emailVerified: boolean;
}

export interface Me {
  user: User;
  membership: { tenantId: string; tenantName: string; role: MembershipRole; hasStore: boolean; demoMode: DemoMode | null } | null;
  needsOnboarding: boolean;
  trialAvailable: boolean;
}

export interface Store {
  id: string;
  name: string;
  slug: string;
  publicCode: string;
  description: string | null;
  whatsapp: string;
  city: string | null;
  address: string | null;
  locationUrl: string | null;
  primaryColor: string;
  secondaryColor: string;
  timezone: string;
  logoUrl: string | null;
  updatedAt: string;
}

export interface Plan {
  id: string;
  code: string;
  name: string;
  tagline: string;
  priceCents: number;
  currency: string;
  billingPeriod: "TRIAL" | "MONTHLY";
  durationDays: number | null;
  isTrial: boolean;
  isRecommended: boolean;
  limits: {
    products: number;
    aiAnalyses: number;
    aiAnalysesPeriod: UsagePeriod;
    users: number;
    branches: number;
  };
  features: {
    inventoryAndSales: boolean;
    advancedReports: boolean;
    onlineCatalog: CatalogAccess;
    catalogAnalytics: boolean;
  };
  highlights: string[];
  promo: { priceCents: number; label: string; endsOn: string } | null;
}

export interface LimitUsage {
  limit: number;
  used: number;
}

export interface ScheduledChange {
  code: string;
  name: string;
  maxProducts: number;
  from: string;
  paid: boolean;
}

export interface Entitlements {
  plan: { id: string; code: string; name: string; isTrial: boolean; priceCents: number; billingPeriod: string };
  pricing: { listPriceCents: number; keepsPriceUntil: string | null; ended: boolean } | null;
  scheduledChange: ScheduledChange | null;
  status: SubscriptionStatus;
  isOperational: boolean;
  startedAt: string;
  expiresAt: string;
  daysRemaining: number;
  dataRetentionUntil: string | null;
  limits: {
    products: LimitUsage;
    aiAnalyses: LimitUsage & { period: UsagePeriod; periodStart: string; periodEnd: string };
    users: LimitUsage;
    branches: LimitUsage;
  };
  features: {
    inventoryAndSales: boolean;
    advancedReports: boolean;
    onlineCatalog: boolean;
    catalogAnalytics: boolean;
  };
}
