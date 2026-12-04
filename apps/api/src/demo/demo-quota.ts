import { HttpStatus } from '@nestjs/common';
import { AppError } from '../common/app-error.js';
import { DEFAULT_TIMEZONE, localDateOf, startOfDay } from '../common/zoned-time.js';
import type { Prisma, PrismaClient } from '../generated/prisma/client.js';
import { dailyLimitMessage, type DemoQuota, quotaApplies, quotaExceeded } from './demo-rules.js';

type Db = Prisma.TransactionClient | PrismaClient;

async function usedToday(db: Db, tenantId: string, quota: DemoQuota, since: Date): Promise<number> {
  const where = { tenantId, createdAt: { gte: since } };
  return quota === 'products' ? db.product.count({ where }) : db.productImage.count({ where });
}

/** Refuses the action when the live demo shop already used its daily quota (La Paz day). */
export async function assertDemoQuota(db: Db, tenantId: string, quota: DemoQuota, now = new Date()): Promise<void> {
  const tenant = await db.tenant.findUnique({ where: { id: tenantId }, select: { demoMode: true } });
  if (!quotaApplies(tenant?.demoMode ?? null)) return;
  const since = startOfDay(localDateOf(now, DEFAULT_TIMEZONE), DEFAULT_TIMEZONE);
  if (quotaExceeded(quota, await usedToday(db, tenantId, quota, since))) {
    throw new AppError(HttpStatus.FORBIDDEN, 'DEMO_DAILY_LIMIT', dailyLimitMessage(quota), { quota });
  }
}
