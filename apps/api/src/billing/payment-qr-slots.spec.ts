import { qrSourceFor } from './payment-qr-slots.js';

describe('qrSourceFor', () => {
  it('uses the version QR only for full-price payments without discount', () => {
    expect(qrSourceFor({ hasDiscount: false, chargeKind: 'FULL' })).toBe('version');
  });

  it('uses the plan-change QR for upgrades and prepaid downgrades', () => {
    expect(qrSourceFor({ hasDiscount: false, chargeKind: 'PRORATED_UPGRADE' })).toBe('plan-change');
    expect(qrSourceFor({ hasDiscount: false, chargeKind: 'SCHEDULED_DOWNGRADE' })).toBe('plan-change');
  });

  it('uses the discounts QR whenever a discount applies', () => {
    expect(qrSourceFor({ hasDiscount: true, chargeKind: 'FULL' })).toBe('discounts');
    expect(qrSourceFor({ hasDiscount: true, chargeKind: 'SCHEDULED_DOWNGRADE' })).toBe('discounts');
  });
});
