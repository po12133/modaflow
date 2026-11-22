import { billingDates, billingDatesError, daysUntil, rateToScaled, summarizeExpenses, toBobCents } from './expense-math.js';
import { detectReceiptType } from './receipt-file.js';

describe('platform expense math', () => {
  it('converts USD with the exchange rate actually paid and keeps BOB as is', () => {
    expect(toBobCents(5000, 'USD', rateToScaled('2'))).toBe(10000);
    expect(toBobCents(1999, 'USD', rateToScaled('6,96'))).toBe(13913);
    expect(toBobCents(10050, 'BOB', null)).toBe(10050);
    expect(() => toBobCents(5000, 'USD', null)).toThrow();
  });

  it('rejects invalid or zero exchange rates', () => {
    expect(rateToScaled('0')).toBeNull();
    expect(rateToScaled('abc')).toBeNull();
    expect(rateToScaled('6.96123')).toBeNull();
    expect(rateToScaled('6.9612')).toBe(69612);
  });

  it('computes profit, margin and the share of each category', () => {
    const s = summarizeExpenses(119000, [
      { category: 'AI', bobCents: 10000 },
      { category: 'SERVER', bobCents: 25000 },
      { category: 'AI', bobCents: 5000 },
    ]);
    expect(s).toMatchObject({ revenue: '1190.00', expenses: '400.00', profit: '790.00', marginPercent: 66.4 });
    expect(s.byCategory).toEqual([
      { category: 'SERVER', amount: '250.00', count: 1, sharePercent: 62.5 },
      { category: 'AI', amount: '150.00', count: 2, sharePercent: 37.5 },
    ]);
    expect(summarizeExpenses(0, [{ category: 'AI', bobCents: 100 }])).toMatchObject({ profit: '-1.00', marginPercent: null });
  });
});

describe('billing type and due date', () => {
  it('accepts a one-time expense without dates and the required dates for the others', () => {
    expect(billingDatesError('ONE_TIME', null, null)).toBeNull();
    expect(billingDatesError('PREPAID', '2026-11-21', '2026-12-20')).toBeNull();
    expect(billingDatesError('PREPAID', '2026-11-21', '2026-11-21')).toBeNull();
    expect(billingDatesError('RECURRING', null, '2026-12-22')).toBeNull();
  });

  it('rejects missing, impossible or reversed dates', () => {
    expect(billingDatesError('PREPAID', '2026-11-21', null)?.field).toBe('dueOn');
    expect(billingDatesError('PREPAID', undefined, '2026-12-20')?.field).toBe('serviceFrom');
    expect(billingDatesError('PREPAID', '2026-02-30', '2026-03-10')?.field).toBe('serviceFrom');
    expect(billingDatesError('RECURRING', null, null)).toEqual({ field: 'dueOn', message: 'Indica la fecha del próximo pago.' });
    expect(billingDatesError('PREPAID', '2026-12-20', '2026-11-21')).toEqual({ field: 'dueOn', message: 'La fecha de fin no puede ser anterior al inicio.' });
  });

  it('drops the dates that do not apply to the billing type', () => {
    expect(billingDates('ONE_TIME', '2026-11-21', '2026-12-20')).toEqual({ serviceFrom: null, dueOn: null });
    expect(billingDates('RECURRING', '2026-11-21', '2026-12-20')).toEqual({ serviceFrom: null, dueOn: '2026-12-20' });
  });

  it('counts the days left until the due date, negative when overdue', () => {
    expect(daysUntil('2026-11-29', '2026-11-22')).toBe(7);
    expect(daysUntil('2026-11-22', '2026-11-22')).toBe(0);
    expect(daysUntil('2026-11-20', '2026-11-22')).toBe(-2);
    expect(daysUntil('2027-03-01', '2027-02-28')).toBe(1);
  });
});

describe('receipt file type', () => {
  it('detects PDF and images by their bytes, not by the declared type', () => {
    expect(detectReceiptType(Buffer.from('%PDF-1.7\n'))).toBe('application/pdf');
    expect(detectReceiptType(Buffer.from([0xff, 0xd8, 0xff, 0xe0]))).toBe('image/jpeg');
    expect(detectReceiptType(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0]))).toBe('image/png');
    expect(detectReceiptType(Buffer.from('RIFF\0\0\0\0WEBPVP8 '))).toBe('image/webp');
    expect(detectReceiptType(Buffer.from('<html>no</html>'))).toBeNull();
  });
});
