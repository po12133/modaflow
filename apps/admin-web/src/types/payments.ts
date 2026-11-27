import type { Paginated, SubscriptionStatus } from "@modaflow/ui/types/common";
import type { ChargeKind, PaymentStatus, PeriodKind, PlatformMethod } from "@modaflow/ui/types/billing";

export interface AdminSubscriptionRow {
  id: string;
  status: SubscriptionStatus;
  effectiveStatus: SubscriptionStatus;
  startedAt: string;
  currentPeriodEnd: string;
  tenant: { id: string; name: string };
  plan: { code: string; name: string };
  periodPrice: string | null;
  lastPayment: { date: string; amount: string } | null;
  nextRenewal: string | null;
}

export interface AdminPaymentRow {
  id: string;
  status: PaymentStatus;
  method: PlatformMethod | null;
  amountExpected: string | null;
  amountConfirmed: string | null;
  submittedAt: string | null;
  createdAt: string;
  reviewedAt: string | null;
  hasReceipt: boolean;
  tenant: { id: string; name: string };
  toPlan: { name: string };
}

export type AdminPaymentPage = Paginated<AdminPaymentRow> & { pendingReview: number };

export interface AdminPaymentDetail extends Omit<AdminPaymentRow, "hasReceipt" | "tenant"> {
  receiptUrl: string | null;
  reviewNote: string | null;
  tenant: { id: string; name: string; subscription: { status: SubscriptionStatus; currentPeriodEnd: string; plan: { name: string } } | null };
  fromPlan: { name: string };
  requestedBy: { name: string; email: string };
  reviewedBy: { name: string } | null;
  planVersion: { version: number; code: string; priceCents: number; honoredUntil: string | null; supersededAt: string | null } | null;
  listAmount: string | null;
  discountLabel: string | null;
  chargeKind: ChargeKind;
  period: { kind: PeriodKind; periodStart: string; periodEnd: string; amount: string } | null;
}
