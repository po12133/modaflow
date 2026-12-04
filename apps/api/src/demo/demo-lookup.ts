import type { Prisma, PrismaClient } from '../generated/prisma/client.js';
import type { DemoMode } from '../generated/prisma/enums.js';

type Db = Prisma.TransactionClient | PrismaClient;

export async function demoModeOfUser(db: Db, userId: string): Promise<DemoMode | null> {
  const membership = await db.tenantMembership.findFirst({
    where: { userId, tenant: { demoMode: { not: null } } },
    select: { tenant: { select: { demoMode: true } } },
  });
  return membership?.tenant.demoMode ?? null;
}
