import { IN_REVIEW_LABEL, IN_REVIEW_TONE, PAYMENT_STATUS_LABELS, PAYMENT_STATUS_TONES } from "../config/billing";
import { cn } from "../lib/utils";
import type { PaymentRequest } from "../types/billing";

export function PaymentStatusBadge({ status, submittedAt }: { status: PaymentRequest["status"]; submittedAt?: string | null }) {
  const inReview = status === "PENDING" && Boolean(submittedAt);
  return (
    <span className={cn("rounded-full px-2 py-0.5 text-xs font-bold whitespace-nowrap", inReview ? IN_REVIEW_TONE : PAYMENT_STATUS_TONES[status])}>
      {inReview ? IN_REVIEW_LABEL : PAYMENT_STATUS_LABELS[status]}
    </span>
  );
}
