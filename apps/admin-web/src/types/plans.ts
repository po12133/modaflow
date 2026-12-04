export interface AdminPlan {
  id: string;
  code: string;
  name: string;
  tagline: string;
  priceCents: number;
  durationDays: number | null;
  billingPeriod: string;
  isTrial: boolean;
  isActive: boolean;
  isRecommended: boolean;
  sortOrder: number;
  maxProducts: number;
  aiAnalysesLimit: number;
  aiAnalysesPeriod: "TOTAL" | "MONTHLY" | "DAILY";
  maxUsers: number;
  maxBranches: number;
  inventoryAndSales: boolean;
  advancedReports: boolean;
  onlineCatalog: "NONE" | "TEMPORARY" | "FULL";
  catalogAnalytics: boolean;
  highlights: string[];
  currentVersion: number | null;
  currentVersionCode: string | null;
  subscriptions: number;
}

export interface AdminPlanVersion {
  id: string;
  version: number;
  code: string;
  priceCents: number;
  maxProducts: number;
  aiAnalysesLimit: number;
  aiAnalysesPeriod: "TOTAL" | "MONTHLY" | "DAILY";
  maxUsers: number;
  maxBranches: number;
  supersededAt: string | null;
  honoredUntil: string | null;
  createdAt: string;
  createdBy: { name: string } | null;
  _count: { subscriptions: number };
}

export interface PlanQr {
  id: string;
  code: string;
  version: number;
  name: string;
  planCode: string;
  planName: string;
  priceCents: number;
  currency: string;
  billingPeriod: string;
  isActive: boolean;
  isCurrent: boolean;
  isChargeable: boolean;
  honoredUntil: string | null;
  subscriptions: number;
  qrImageUrl: string | null;
  qrExpiresOn: string | null;
}
