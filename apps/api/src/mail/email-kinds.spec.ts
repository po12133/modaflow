import { EMAIL_KINDS, isDisabled, notificationKind } from './email-kinds.js';

describe('email kinds', () => {
  it('never disables verification or password reset', () => {
    expect(isDisabled('VERIFICATION', ['VERIFICATION'])).toBe(false);
    expect(isDisabled('PASSWORD_RESET', ['PASSWORD_RESET'])).toBe(false);
  });

  it('disables optional kinds that are listed', () => {
    expect(isDisabled('WELCOME', ['WELCOME'])).toBe(true);
    expect(isDisabled('WELCOME', [])).toBe(false);
    expect(isDisabled('UNKNOWN', ['UNKNOWN'])).toBe(false);
  });

  it('separates team notices from tenant notices', () => {
    expect(notificationKind('PAYMENT_SUBMITTED', 'ADMIN')).toBe('ADMIN_PAYMENT_SUBMITTED');
    expect(notificationKind('PAYMENT_SUBMITTED', 'TENANT')).toBe('PAYMENT_SUBMITTED');
  });

  it('marks only code and link emails as secret', () => {
    expect(
      EMAIL_KINDS.filter((k) => k.secret)
        .map((k) => k.kind)
        .sort(),
    ).toEqual(['PASSWORD_RESET', 'VERIFICATION']);
  });
});
