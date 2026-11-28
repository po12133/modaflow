import type { Prisma } from '../generated/prisma/client.js';

export const PAYMENT_SELECT = {
  id: true,
  status: true,
  method: true,
  amountExpected: true,
  amountConfirmed: true,
  listAmount: true,
  discountLabel: true,
  planDiscountId: true,
  tenantDiscountId: true,
  chargeKind: true,
  receiptKey: true,
  receiptUploadedAt: true,
  submittedAt: true,
  reviewedAt: true,
  reviewNote: true,
  createdAt: true,
  toPlan: { select: { code: true, name: true } },
  fromPlan: { select: { name: true } },
  period: { select: { kind: true, periodStart: true, periodEnd: true } },
} as const;

export type PaymentRow = Prisma.PlanChangeRequestGetPayload<{ select: typeof PAYMENT_SELECT }>;
