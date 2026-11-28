import type { ChargeKind, PaymentStatus, PeriodKind, PlatformMethod } from "../types/billing";

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  PENDING: "Pendiente",
  APPROVED: "Aprobado",
  REJECTED: "Rechazado",
  CANCELED: "Cancelado",
};

export const PAYMENT_STATUS_TONES: Record<PaymentStatus, string> = {
  PENDING: "bg-amber/15 text-[#7a4f00]",
  APPROVED: "bg-success/15 text-success-foreground",
  REJECTED: "bg-destructive/10 text-destructive",
  CANCELED: "bg-muted text-ink-2",
};

/** A pending payment whose receipt was sent is shown as its own state. */
export const IN_REVIEW_LABEL = "En revisión";
export const IN_REVIEW_TONE = "bg-[#e7efff] text-[#2357b8]";

export const METHOD_LABELS: Record<PlatformMethod, string> = { QR: "QR bancario", TRANSFER: "Transferencia bancaria" };

export const PERIOD_KIND_LABELS: Record<PeriodKind, string> = {
  TRIAL: "Prueba gratuita",
  ACTIVATION: "Activación",
  RENEWAL: "Renovación",
  PLAN_CHANGE: "Cambio de plan",
  EXTENSION: "Extensión de prueba",
  GIFT: "Regalo por código",
};

export const CHARGE_KIND_NOTES: Record<ChargeKind, string | null> = {
  FULL: null,
  PRORATED_UPGRADE: "Subida de plan: se cobra solo la diferencia por los días que faltan. El plan mantiene su fecha de vencimiento.",
  SCHEDULED_DOWNGRADE: "Bajada de plan pagada por adelantado: el plan nuevo empieza cuando vence el actual.",
};
