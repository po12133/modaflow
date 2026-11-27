import type { ChargeKind } from '../generated/prisma/enums.js';

export const QR_SLOTS = ['general', 'discounts', 'plan-change'] as const;
export type QrSlot = (typeof QR_SLOTS)[number];

export const QR_SLOT_FIELDS = {
  general: { key: 'qrImageKey', expiresOn: 'qrExpiresOn', label: 'QR general' },
  discounts: { key: 'discountQrKey', expiresOn: 'discountQrExpiresOn', label: 'QR de descuentos' },
  'plan-change': { key: 'planChangeQrKey', expiresOn: 'planChangeQrExpiresOn', label: 'QR de cambios de plan' },
} as const;

export type QrSource = 'version' | Exclude<QrSlot, 'general'>;

export interface QrPayment {
  hasDiscount: boolean;
  chargeKind: ChargeKind;
}

/** Discounted and plan-change amounts never match a version's fixed-amount QR, so they use an open-amount QR. */
export function qrSourceFor(payment: QrPayment): QrSource {
  if (payment.hasDiscount) return 'discounts';
  if (payment.chargeKind !== 'FULL') return 'plan-change';
  return 'version';
}
