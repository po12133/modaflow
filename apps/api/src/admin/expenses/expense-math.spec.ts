import { daysUntil, rateToScaled, summarizeExpenses, toBobCents } from './expense-math.js';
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
      { category: 'SERVER', group: 'PLATFORM', amount: '250.00', count: 1, sharePercent: 62.5 },
      { category: 'AI', group: 'PLATFORM', amount: '150.00', count: 2, sharePercent: 37.5 },
    ]);
    expect(
      summarizeExpenses(0, [
        { category: 'AI', bobCents: 300 },
        { category: 'UTILITIES', bobCents: 100 },
      ]).byGroup,
    ).toEqual([
      { group: 'PLATFORM', amount: '3.00', sharePercent: 75 },
      { group: 'OPERATION', amount: '1.00', sharePercent: 25 },
    ]);
    expect(summarizeExpenses(0, [{ category: 'AI', bobCents: 100 }])).toMatchObject({ profit: '-1.00', marginPercent: null });
  });
});

describe('days until a date', () => {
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
