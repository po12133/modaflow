import type { Prisma } from '../generated/prisma/client.js';

/** True once the shop had any paid period (activation, renewal or plan change). */
export async function hasPaidPlan(db: Prisma.TransactionClient, tenantId: string): Promise<boolean> {
  return (await db.subscriptionPeriod.count({ where: { tenantId, kind: { in: ['ACTIVATION', 'RENEWAL', 'PLAN_CHANGE'] } } })) > 0;
}
