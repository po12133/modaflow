import type { DiscountKind, DiscountSource, SubscriptionStatus } from '../generated/prisma/enums.js';

/** A discount never takes a payment below this amount, so every payment still needs a receipt. */
export const MIN_CHARGE_CENTS = 100;
export const MAX_PERCENT = 99;
export const CODE_PATTERN = /^[A-Z0-9_-]{3,30}$/;

export interface DiscountTerms {
  kind: DiscountKind;
  value: number;
}

export interface DiscountCandidate extends DiscountTerms {
  source: DiscountSource;
  label: string;
  planDiscountId?: string;
  tenantDiscountId?: string;
}

export interface Quote {
  listCents: number;
  amountCents: number;
  discount: (DiscountCandidate & { cents: number }) | null;
}

export const normalizeCode = (code: string) => code.trim().toUpperCase();

export function discountCents(priceCents: number, terms: DiscountTerms): number {
  const raw = terms.kind === 'PERCENT' ? Math.round((priceCents * Math.min(terms.value, MAX_PERCENT)) / 100) : terms.value;
  return Math.max(0, Math.min(raw, priceCents - MIN_CHARGE_CENTS));
}

/** Discounts do not add up: the one that leaves the lowest amount wins. */
export function bestQuote(priceCents: number, candidates: DiscountCandidate[]): Quote {
  let best: Quote['discount'] = null;
  for (const c of candidates) {
    const cents = discountCents(priceCents, c);
    if (cents > 0 && (!best || cents > best.cents)) best = { ...c, cents };
  }
  return { listCents: priceCents, amountCents: priceCents - (best?.cents ?? 0), discount: best };
}

export interface DateWindow {
  startsOn: Date | null;
  endsOn: Date | null;
}

const day = (d: Date) => d.toISOString().slice(0, 10);

export function inWindow(w: DateWindow, today: string): boolean {
  return (!w.startsOn || day(w.startsOn) <= today) && (!w.endsOn || day(w.endsOn) >= today);
}

export function grantApplies(g: { planIds: readonly string[]; paymentsLeft: number | null }, planId: string): boolean {
  return (g.planIds.length === 0 || g.planIds.includes(planId)) && (g.paymentsLeft === null || g.paymentsLeft > 0);
}

export interface RedeemableCode extends DateWindow {
  isActive: boolean;
  maxRedemptions: number | null;
}

export function codeProblem(code: RedeemableCode, redemptions: number, today: string): string | null {
  if (!code.isActive) return 'Este código ya no está disponible.';
  if (code.startsOn && day(code.startsOn) > today) return `Este código se puede usar desde el ${day(code.startsOn)}.`;
  if (code.endsOn && day(code.endsOn) < today) return 'Este código ya venció.';
  if (code.maxRedemptions !== null && redemptions >= code.maxRedemptions) return 'Este código ya alcanzó su límite de usos.';
  return null;
}

export function termsText(t: DiscountTerms): string {
  return t.kind === 'PERCENT' ? `${t.value} %` : `Bs ${(t.value / 100).toFixed(2)}`;
}

export function validTerms(t: DiscountTerms): string | null {
  if (!Number.isInteger(t.value) || t.value <= 0) return 'El descuento debe ser mayor a cero.';
  if (t.kind === 'PERCENT' && t.value > MAX_PERCENT) return `El porcentaje máximo es ${MAX_PERCENT} %.`;
  return null;
}

/** A promotion is used once per shop: rows sharing a group with a pending or approved payment of the shop no longer apply. */
export function unusedPromotions<T extends { groupId: string }>(rows: T[], usedGroups: ReadonlySet<string>): T[] {
  return rows.filter((r) => !usedGroups.has(r.groupId));
}

/** Free days for the shop that invited: only on a paid plan (running or expired) that is not suspended or canceled. */
export function referralRewardDays(days: number, referrer: { planIsTrial: boolean; effective: SubscriptionStatus }): number {
  if (days <= 0 || referrer.planIsTrial || referrer.effective === 'PENDING_PAYMENT') return 0;
  return referrer.effective === 'SUSPENDED' || referrer.effective === 'CANCELED' ? 0 : days;
}

/** Commission on an approved payment, in cents, rounded to the cent. */
export function commissionCents(paidCents: number, percent: number): number {
  return Math.round((paidCents * percent) / 100);
}

export function removeDiscountProblem(grant: { source: DiscountSource; usedPayments: number }, pendingPayments: number): string | null {
  if (grant.source !== 'CODE') return 'Solo puedes quitar códigos de descuento.';
  if (grant.usedPayments > 0) return 'Este descuento ya se usó en un pago y no se puede quitar.';
  if (pendingPayments > 0) return 'Tienes un pago pendiente con este descuento. Cancélalo primero para quitar el código.';
  return null;
}
