import { categoryBillingError, defaultBilling } from './expense-categories.js';
import { expenseMoney } from './expense-money.js';
import { nextBill, nextPeriod, normalizeSchedule, scheduleError } from './expense-schedule.js';

const paid = { status: 'PAID' as const, spentOn: '2026-11-22' };

describe('expense schedule', () => {
  it('accepts each billing type with the dates it needs', () => {
    expect(scheduleError({ ...paid, billing: 'ONE_TIME' })).toBeNull();
    expect(scheduleError({ ...paid, billing: 'PREPAID', serviceFrom: '2026-11-21', serviceTo: '2026-12-20', repeatMonths: 1 })).toBeNull();
    expect(scheduleError({ ...paid, billing: 'POSTPAID', serviceFrom: '2026-10-01', serviceTo: '2026-10-31', dueOn: '2026-11-10' })).toBeNull();
    expect(scheduleError({ status: 'PENDING', billing: 'POSTPAID', serviceFrom: '2026-11-01', serviceTo: '2026-11-30', dueOn: '2026-12-10' })).toBeNull();
  });

  it('rejects missing, impossible or reversed dates', () => {
    expect(scheduleError({ status: 'PAID', billing: 'ONE_TIME' })?.field).toBe('spentOn');
    expect(scheduleError({ ...paid, billing: 'PREPAID', serviceFrom: '2026-11-21' })?.field).toBe('serviceTo');
    expect(scheduleError({ ...paid, billing: 'PREPAID', serviceFrom: '2026-02-30', serviceTo: '2026-03-10' })?.field).toBe('serviceFrom');
    expect(scheduleError({ ...paid, billing: 'PREPAID', serviceFrom: '2026-12-20', serviceTo: '2026-11-21' })).toEqual({
      field: 'serviceTo',
      message: 'La fecha de fin no puede ser anterior al inicio.',
    });
    expect(scheduleError({ ...paid, billing: 'POSTPAID', serviceFrom: '2026-10-01' })?.field).toBe('serviceTo');
    expect(scheduleError({ ...paid, billing: 'PREPAID', serviceFrom: '2026-11-21', serviceTo: '2026-12-20', repeatMonths: 0 })?.field).toBe('repeatMonths');
    expect(scheduleError({ ...paid, billing: 'PREPAID', serviceFrom: '2026-11-21', serviceTo: '2026-12-20', remindDays: 90 })?.field).toBe('remindDays');
  });

  it('only lets a postpaid bill stay pending', () => {
    expect(scheduleError({ status: 'PENDING', billing: 'PREPAID', serviceFrom: '2026-11-21', serviceTo: '2026-12-20' })?.field).toBe('status');
    expect(scheduleError({ status: 'PENDING', billing: 'ONE_TIME' })?.field).toBe('status');
  });

  it('drops the fields that do not apply', () => {
    expect(
      normalizeSchedule({
        ...paid,
        billing: 'ONE_TIME',
        serviceFrom: '2026-11-01',
        serviceTo: '2026-11-30',
        dueOn: '2026-12-01',
        repeatMonths: 1,
        remindDays: 7,
      }),
    ).toEqual({ ...paid, billing: 'ONE_TIME', repeatMonths: null, remindDays: null, serviceFrom: null, serviceTo: null, dueOn: null });
    expect(normalizeSchedule({ ...paid, billing: 'PREPAID', serviceFrom: '2026-11-01', serviceTo: '2026-11-30', dueOn: '2026-12-01' }).dueOn).toBeNull();
    expect(
      normalizeSchedule({
        status: 'PENDING',
        billing: 'POSTPAID',
        spentOn: '2026-11-22',
        serviceFrom: '2026-11-01',
        serviceTo: '2026-11-30',
        dueOn: '2026-12-10',
      }),
    ).toMatchObject({ spentOn: null, dueOn: '2026-11-30' });
  });

  it('computes the next period by months or with the same length', () => {
    expect(nextPeriod('2026-11-21', '2026-12-20', 1)).toEqual({ from: '2026-12-21', to: '2027-01-20' });
    expect(nextPeriod('2026-01-01', '2026-01-31', 1)).toEqual({ from: '2026-02-01', to: '2026-02-28' });
    expect(nextPeriod('2026-01-01', '2026-12-31', 12)).toEqual({ from: '2027-01-01', to: '2027-12-31' });
    expect(nextPeriod('2026-11-01', '2026-11-10', null)).toEqual({ from: '2026-11-11', to: '2026-11-20' });
  });

  it('schedules the next postpaid bill keeping the days between period end and due date', () => {
    expect(nextBill({ serviceFrom: '2026-10-01', serviceTo: '2026-10-31', dueOn: '2026-11-10', repeatMonths: 1 })).toEqual({
      serviceFrom: '2026-11-01',
      serviceTo: '2026-11-30',
      dueOn: '2026-12-10',
    });
  });
});

describe('expense money', () => {
  it('keeps only the estimate while pending', () => {
    expect(expenseMoney('PENDING', { amount: '50', currency: 'USD' })).toEqual({
      ok: true,
      value: { estimatedAmount: '50.00', amount: null, exchangeRate: null, amountBob: null },
    });
  });

  it('converts paid USD with the rate paid and keeps the earlier estimate', () => {
    expect(expenseMoney('PAID', { amount: '52.5', currency: 'USD', exchangeRate: '7' }, '50.00')).toEqual({
      ok: true,
      value: { estimatedAmount: '50.00', amount: '52.50', exchangeRate: '7', amountBob: '367.50' },
    });
    expect(expenseMoney('PAID', { amount: '10', currency: 'USD' })).toMatchObject({ ok: false, error: { field: 'exchangeRate' } });
    expect(expenseMoney('PAID', { amount: '0', currency: 'BOB' })).toMatchObject({ ok: false, error: { field: 'amount' } });
  });
});

describe('billing allowed by category', () => {
  it('uses the category default and rejects types the category does not allow', () => {
    expect(defaultBilling('UTILITIES')).toBe('POSTPAID');
    expect(defaultBilling('EQUIPMENT')).toBe('ONE_TIME');
    expect(defaultBilling('DOMAIN')).toBe('PREPAID');
    expect(categoryBillingError('INTERNET', 'PREPAID')).toBeNull();
    expect(categoryBillingError('EQUIPMENT', 'POSTPAID')?.field).toBe('billing');
    expect(categoryBillingError('UTILITIES', 'ONE_TIME')?.field).toBe('billing');
  });
});

describe('AI credit expenses', () => {
  it('needs a provider and the USD credit only in the AI category', async () => {
    const { aiCredit } = await import('./expense-ai.js');
    expect(aiCredit('SERVER', 'anthropic', '50')).toEqual({ ok: true, value: { aiProvider: null, creditUsd: null } });
    expect(aiCredit('AI', null, '50')).toMatchObject({ ok: false, error: { field: 'aiProvider' } });
    expect(aiCredit('AI', 'teamsoclo', '')).toMatchObject({ ok: false, error: { field: 'creditUsd' } });
    expect(aiCredit('AI', 'teamsoclo', '100')).toEqual({ ok: true, value: { aiProvider: 'teamsoclo', creditUsd: '100.00' } });
  });

  it('lets a Claude credit stay open until it runs out', () => {
    expect(scheduleError({ ...paid, billing: 'PREPAID', serviceFrom: '2026-11-22', openEnded: true })).toBeNull();
    expect(
      normalizeSchedule({ ...paid, billing: 'PREPAID', serviceFrom: '2026-11-22', serviceTo: '2026-12-22', repeatMonths: 1, remindDays: 7, openEnded: true }),
    ).toMatchObject({ serviceTo: null, repeatMonths: null, remindDays: null });
  });
});
