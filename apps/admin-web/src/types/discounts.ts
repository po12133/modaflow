export type DiscountKind = "PERCENT" | "AMOUNT";

export interface PlanDiscountRow {
  id: string;
  kind: DiscountKind;
  value: number;
  label: string;
  startsOn: string;
  endsOn: string;
}

export interface DiscountCodeRow {
  id: string;
  code: string;
  description: string | null;
  kind: DiscountKind;
  value: number;
  terms: string;
  planId: string | null;
  planName: string | null;
  maxPayments: number | null;
  maxRedemptions: number | null;
  startsOn: string | null;
  endsOn: string | null;
  isActive: boolean;
  createdBy: string | null;
  createdAt: string;
  redemptions: number;
  paidPayments: number;
}

export interface ReferralRow {
  id: string;
  createdAt: string;
  usedPayments: number;
  referrerRewardedAt: string | null;
  referrerRewardDays: number | null;
  tenant: { id: string; name: string };
  referrer: { id: string; name: string } | null;
}

export interface ReferralSettings {
  referralEnabled: boolean;
  referralDiscountKind: DiscountKind;
  referralDiscountValue: number;
  referralPayments: number;
  referralRewardDays: number;
}
