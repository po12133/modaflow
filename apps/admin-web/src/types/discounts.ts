export type DiscountKind = "PERCENT" | "AMOUNT";
export type CodeType = "DISCOUNT" | "FREE_DAYS" | "FREE_PLAN";

export interface DiscountCodeRow {
  id: string;
  code: string;
  description: string | null;
  type: CodeType;
  kind: DiscountKind | null;
  value: number | null;
  giftPlanId: string | null;
  giftDays: number | null;
  giftMonths: number | null;
  benefit: string;
  planIds: string[];
  planNames: string[];
  maxPayments: number | null;
  commissionPercent: number | null;
  commissionPayee: string | null;
  maxRedemptions: number | null;
  startsOn: string | null;
  endsOn: string | null;
  isActive: boolean;
  createdBy: string | null;
  createdAt: string;
  redemptions: number;
  paidPayments: number;
  deletable: boolean;
}

export interface PromotionPlan {
  discountId: string;
  planName: string;
  versionCode: string;
  priceCents: number;
  versionReplaced: boolean;
}

export interface PromotionRow {
  id: string;
  kind: DiscountKind;
  value: number;
  terms: string;
  label: string;
  startsOn: string;
  endsOn: string;
  canceledAt: string | null;
  requests: number;
  deletable: boolean;
  plans: PromotionPlan[];
}

export type UsageKind = "DISCOUNT" | "REFERRAL" | "GIFT";

export interface CodeUsageRow {
  id: string;
  kind: UsageKind;
  code: string;
  benefit: string;
  createdAt: string;
  tenant: { id: string; name: string };
  referrer: { id: string; name: string } | null;
  status: string;
}

export interface ReferralSettings {
  referralEnabled: boolean;
  referralDiscountKind: DiscountKind;
  referralDiscountValue: number;
  referralPayments: number;
  referralRewardDays: number;
}
