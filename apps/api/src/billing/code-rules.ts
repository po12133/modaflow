import type { CodeType, DiscountKind, SubscriptionStatus } from '../generated/prisma/enums.js';
import { addMonthsUtc } from './billing-rules.js';
import { validTerms } from './discount-rules.js';

const DAY_MS = 86_400_000;

export const appliesToPlan = (planIds: readonly string[], planId: string) => planIds.length === 0 || planIds.includes(planId);

export interface GiftCode {
  type: Exclude<CodeType, 'DISCOUNT'>;
  giftPlanId: string | null;
  giftDays: number | null;
  giftMonths: number | null;
}

export interface GiftSubscription {
  effective: SubscriptionStatus;
  planId: string;
  planIsTrial: boolean;
  currentPeriodEnd: Date;
  scheduledPlanId: string | null;
}

export type GiftOutcome =
  { ok: true; planId: string; start: Date; end: Date; switchNow: boolean; deferred: boolean; status: 'ACTIVE' | 'TRIALING' } | { ok: false; reason: string };

export function giftEnd(start: Date, code: Pick<GiftCode, 'giftDays' | 'giftMonths'>): Date {
  return code.giftMonths ? addMonthsUtc(start, code.giftMonths) : new Date(start.getTime() + (code.giftDays ?? 0) * DAY_MS);
}

export function giftOutcome(sub: GiftSubscription, code: GiftCode, now: Date): GiftOutcome {
  if (sub.effective === 'SUSPENDED' || sub.effective === 'CANCELED') return { ok: false, reason: 'Tu negocio no está activo. Escribe a soporte de ModaFlow.' };
  const running = sub.effective === 'ACTIVE' || sub.effective === 'TRIALING';
  if (code.type === 'FREE_DAYS') {
    if (sub.effective === 'PENDING_PAYMENT') return { ok: false, reason: 'Los días gratis se suman cuando tu primer pago esté aprobado.' };
    if (sub.planIsTrial) return { ok: false, reason: 'Los días gratis son para tiendas con un plan pagado, activo o vencido. Elige un plan para usarlos.' };
    const start = running ? sub.currentPeriodEnd : now;
    return {
      ok: true,
      planId: sub.planId,
      start,
      end: giftEnd(start, code),
      switchNow: false,
      deferred: false,
      status: sub.planIsTrial ? 'TRIALING' : 'ACTIVE',
    };
  }
  const target = code.giftPlanId;
  if (!target) return { ok: false, reason: 'Este código no tiene un plan asignado.' };
  if (sub.effective !== 'ACTIVE' || sub.planIsTrial) {
    return { ok: true, planId: target, start: now, end: giftEnd(now, code), switchNow: true, deferred: false, status: 'ACTIVE' };
  }
  if (sub.scheduledPlanId && sub.scheduledPlanId !== target) {
    return { ok: false, reason: 'Tienes un cambio de plan programado. Cancélalo antes de usar este código.' };
  }
  const start = sub.currentPeriodEnd;
  return { ok: true, planId: target, start, end: giftEnd(start, code), switchNow: false, deferred: target !== sub.planId, status: 'ACTIVE' };
}

export function giftText(code: { giftDays: number | null; giftMonths: number | null; giftPlanName: string | null }): string {
  const length = code.giftMonths ? `${code.giftMonths} ${code.giftMonths === 1 ? 'mes' : 'meses'}` : `${code.giftDays} ${code.giftDays === 1 ? 'día' : 'días'}`;
  return code.giftPlanName ? `${length} gratis del plan ${code.giftPlanName}` : `${length} gratis en tu plan`;
}

export interface CodeShape {
  type: CodeType;
  kind?: DiscountKind | null;
  value?: number | null;
  giftPlanId?: string | null;
  giftDays?: number | null;
  giftMonths?: number | null;
  commissionPercent?: number | null;
  commissionPayee?: string | null;
}

export function codeShapeProblem(c: CodeShape): { field: string; message: string } | null {
  if (c.commissionPercent) {
    if (c.type !== 'DISCOUNT') return { field: 'commissionPercent', message: 'Solo los códigos de descuento pueden pagar comisión.' };
    if (c.commissionPercent < 1 || c.commissionPercent > 100) return { field: 'commissionPercent', message: 'La comisión va de 1 a 100 %.' };
    if ((c.commissionPayee ?? '').trim().length < 2) return { field: 'commissionPayee', message: 'Indica a quién se le paga la comisión.' };
  }
  if (c.type === 'DISCOUNT') {
    if (!c.kind || !c.value) return { field: 'value', message: 'Indica el descuento.' };
    const problem = validTerms({ kind: c.kind, value: c.value });
    return problem ? { field: 'value', message: problem } : null;
  }
  if (c.type === 'FREE_DAYS') return c.giftDays && c.giftDays >= 1 && c.giftDays <= 365 ? null : { field: 'giftDays', message: 'Indica de 1 a 365 días.' };
  if (!c.giftPlanId) return { field: 'giftPlanId', message: 'Elige el plan que se regala.' };
  if (Boolean(c.giftDays) === Boolean(c.giftMonths)) return { field: 'giftDays', message: 'Indica los días o los meses gratis (uno de los dos).' };
  if (c.giftMonths && (c.giftMonths < 1 || c.giftMonths > 12)) return { field: 'giftMonths', message: 'Indica de 1 a 12 meses.' };
  if (c.giftDays && (c.giftDays < 1 || c.giftDays > 365)) return { field: 'giftDays', message: 'Indica de 1 a 365 días.' };
  return null;
}
