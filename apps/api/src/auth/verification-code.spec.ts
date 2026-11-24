import { checkCode, generateCode, hashCode, MAX_CODE_ATTEMPTS, resendWaitSeconds } from './verification-code.js';

describe('verification codes', () => {
  const now = new Date('2026-11-25T12:00:00Z');
  const row = (code: string, patch: Partial<{ attempts: number; expiresAt: Date; sentAt: Date }> = {}) => ({
    codeHash: hashCode('u1', code),
    attempts: 0,
    expiresAt: new Date(now.getTime() + 60_000),
    sentAt: now,
    ...patch,
  });

  it('generates six digits', () => {
    for (let i = 0; i < 50; i++) expect(generateCode()).toMatch(/^\d{6}$/);
  });

  it('accepts the right code for the same user only', () => {
    expect(checkCode(row('012345'), 'u1', '012345', now)).toBe('OK');
    expect(checkCode(row('012345'), 'u1', '012346', now)).toBe('WRONG');
    expect(checkCode(row('012345'), 'u2', '012345', now)).toBe('WRONG');
  });

  it('treats missing, expired or exhausted codes as expired', () => {
    expect(checkCode(null, 'u1', '012345', now)).toBe('EXPIRED');
    expect(checkCode(row('012345', { expiresAt: now }), 'u1', '012345', now)).toBe('EXPIRED');
    expect(checkCode(row('012345', { attempts: MAX_CODE_ATTEMPTS }), 'u1', '012345', now)).toBe('EXPIRED');
  });

  it('enforces the resend cooldown', () => {
    expect(resendWaitSeconds(null, now)).toBe(0);
    expect(resendWaitSeconds({ sentAt: new Date(now.getTime() - 15_000) }, now)).toBe(45);
    expect(resendWaitSeconds({ sentAt: new Date(now.getTime() - 61_000) }, now)).toBe(0);
  });
});
