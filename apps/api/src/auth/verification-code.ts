import { randomInt, timingSafeEqual } from 'node:crypto';
import { sha256 } from '../common/crypto.js';

export const CODE_TTL_MINUTES = 15;
export const MAX_CODE_ATTEMPTS = 5;
export const RESEND_COOLDOWN_SECONDS = 60;

export const generateCode = (): string => randomInt(0, 1_000_000).toString().padStart(6, '0');

export const hashCode = (userId: string, code: string): string => sha256(`${userId}:${code}`);

export function sameHash(a: string, b: string): boolean {
  const left = Buffer.from(a, 'hex');
  const right = Buffer.from(b, 'hex');
  return left.length === right.length && timingSafeEqual(left, right);
}

export interface CodeRow {
  codeHash: string;
  attempts: number;
  expiresAt: Date;
  sentAt: Date;
}

export type CodeCheck = 'OK' | 'WRONG' | 'EXPIRED';

export function checkCode(row: CodeRow | null, userId: string, code: string, now: Date): CodeCheck {
  if (!row || row.expiresAt <= now || row.attempts >= MAX_CODE_ATTEMPTS) return 'EXPIRED';
  return sameHash(row.codeHash, hashCode(userId, code)) ? 'OK' : 'WRONG';
}

export function resendWaitSeconds(row: Pick<CodeRow, 'sentAt'> | null, now: Date): number {
  if (!row) return 0;
  const elapsed = (now.getTime() - row.sentAt.getTime()) / 1000;
  return Math.max(0, Math.ceil(RESEND_COOLDOWN_SECONDS - elapsed));
}
