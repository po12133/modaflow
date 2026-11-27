import type { ChargeKind } from '../generated/prisma/enums.js';

const DAY_MS = 86_400_000;
const MONTH_DAYS = 30;
const MIN_CHARGE_CENTS = 100;

export type ChangeDirection = 'NEW' | 'RENEWAL' | 'UPGRADE' | 'DOWNGRADE';

export interface ChangeContext {
  paidAndCurrent: boolean;
  currentPlanId: string;
  currentMonthlyCents: number;
}

export function changeDirection(ctx: ChangeContext, targetPlanId: string, targetMonthlyCents: number): ChangeDirection {
  if (!ctx.paidAndCurrent) return 'NEW';
  if (targetPlanId === ctx.currentPlanId) return 'RENEWAL';
  return targetMonthlyCents > ctx.currentMonthlyCents ? 'UPGRADE' : 'DOWNGRADE';
}

export function daysLeft(periodEnd: Date, now: Date): number {
  return Math.max(0, Math.ceil((periodEnd.getTime() - now.getTime()) / DAY_MS));
}

export function proratedUpgradeCents(currentMonthlyCents: number, targetMonthlyCents: number, periodEnd: Date, now: Date): number {
  const cents = ((targetMonthlyCents - currentMonthlyCents) * daysLeft(periodEnd, now)) / MONTH_DAYS;
  return Math.max(MIN_CHARGE_CENTS, Math.round(cents / 100) * 100);
}

export type ChargeDecision = { kind: ChargeKind } | { error: 'DOWNGRADE_NOT_SCHEDULED' | 'PLAN_CHANGE_PREPAID' };

export interface ScheduleState {
  scheduledPlanId: string | null;
  scheduledPaid: boolean;
}

export function chargeDecision(direction: ChangeDirection, schedule: ScheduleState, targetPlanId: string): ChargeDecision {
  const isScheduledTarget = schedule.scheduledPlanId === targetPlanId;
  if (schedule.scheduledPaid && !isScheduledTarget) return { error: 'PLAN_CHANGE_PREPAID' };
  if (direction === 'UPGRADE') return { kind: 'PRORATED_UPGRADE' };
  if (direction === 'DOWNGRADE') return isScheduledTarget ? { kind: 'SCHEDULED_DOWNGRADE' } : { error: 'DOWNGRADE_NOT_SCHEDULED' };
  return { kind: 'FULL' };
}
