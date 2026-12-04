import type { DemoMode } from '../generated/prisma/enums.js';

export type DemoQuota = 'products' | 'uploads';

export const DEMO_DAILY_QUOTAS: Record<DemoQuota, number> = { products: 20, uploads: 60 };

export const DEMO_QUOTA_LABELS: Record<DemoQuota, string> = { products: 'productos nuevos', uploads: 'fotos' };

export const DEMO_RESTRICTED_MESSAGE = 'Esta acción no está disponible en la cuenta de demostración. Crea tu propia cuenta para usarla.';

/** Account changes and purchases are refused for any demo shop, even while staff prepares it. */
export function isRestricted(mode: DemoMode | null): boolean {
  return mode !== null;
}

/** Daily quotas only bind visitors: staff preparing the shop works without them. */
export function quotaApplies(mode: DemoMode | null): boolean {
  return mode === 'LIVE';
}

export function quotaExceeded(quota: DemoQuota, usedToday: number): boolean {
  return usedToday >= DEMO_DAILY_QUOTAS[quota];
}

export function dailyLimitMessage(quota: DemoQuota): string {
  return `La demo permite hasta ${DEMO_DAILY_QUOTAS[quota]} ${DEMO_QUOTA_LABELS[quota]} por día. Vuelve mañana o crea tu propia cuenta.`;
}
