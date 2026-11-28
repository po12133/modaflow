export type PaymentStatus = "PENDING" | "APPROVED" | "REJECTED" | "CANCELED";
export type PlatformMethod = "QR" | "TRANSFER";
export type PeriodKind = "TRIAL" | "ACTIVATION" | "RENEWAL" | "PLAN_CHANGE" | "EXTENSION" | "GIFT";
export type ChargeKind = "FULL" | "PRORATED_UPGRADE" | "SCHEDULED_DOWNGRADE";

export interface PaymentInfo {
  methods: PlatformMethod[];
  accountHolder: string | null;
  bankName: string | null;
  accountNumber: string | null;
  accountType: string | null;
  instructions: string | null;
  qrImageUrl: string | null;
  supportWhatsapp: string | null;
  currency: string;
}

export interface PaymentRequest {
  id: string;
  status: PaymentStatus;
  method: PlatformMethod | null;
  amountExpected: string | null;
  amountConfirmed: string | null;
  listAmount: string | null;
  discountLabel: string | null;
  /** Discount applied: none, promo:<id> or grant:<id>. */
  discountKey: string;
  chargeKind: ChargeKind;
  hasReceipt: boolean;
  receiptUrl: string | null;
  receiptUploadedAt: string | null;
  submittedAt: string | null;
  reviewedAt: string | null;
  reviewNote: string | null;
  createdAt: string;
  toPlan: { code: string; name: string };
  fromPlan: { name: string };
  period: { kind: PeriodKind; periodStart: string; periodEnd: string } | null;
}

export interface DiscountGrant {
  id: string;
  source: "CODE" | "REFERRAL";
  label: string;
  description: string | null;
  terms: string;
  planNames: string[];
  paymentsLeft: number | null;
  usedPayments: number;
  createdAt: string;
}

export type RedemptionStatus = "PENDING" | "APPLIED" | "REJECTED";

export interface DiscountGift {
  id: string;
  code: string;
  gift: string;
  status: RedemptionStatus;
  note: string | null;
  createdAt: string;
  appliedAt: string | null;
  periodStart: string | null;
  periodEnd: string | null;
}

export type RedeemedKind = "DISCOUNT" | "REFERRAL" | "GIFT";

export interface DiscountsView {
  referral: { code: string; discount: string; payments: number; rewardDays: number; rewardNeedsPaidPlan: boolean; invited: number; rewarded: number } | null;
  canUseReferral: boolean;
  /** True until the shop pays its first plan: launch promotions only apply then. */
  firstPurchase: boolean;
  grants: DiscountGrant[];
  gifts: DiscountGift[];
}

export interface DiscountOption {
  key: string;
  label: string;
  terms: string;
  amount: string;
}

export interface PlanDiscountOptions {
  planCode: string;
  listAmount: string;
  options: DiscountOption[];
  best: string | null;
}

export interface SubscriptionPeriodRow {
  id: string;
  kind: PeriodKind;
  periodStart: string;
  periodEnd: string;
  amount: string;
  plan: { name: string };
  createdAt: string;
}

export interface AppNotification {
  id: string;
  audience: "TENANT" | "ADMIN";
  type: string;
  title: string;
  body: string;
  link: string | null;
  readAt: string | null;
  emailStatus: string;
  createdAt: string;
}

export interface NotificationPage {
  items: AppNotification[];
  total: number;
  unread: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
