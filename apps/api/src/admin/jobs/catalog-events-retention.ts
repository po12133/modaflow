import type { Prisma } from '../../generated/prisma/client.js';

const RETENTION_DAYS = 400;

/** Catalog statistics older than a year and a month are not shown in any report. */
export async function purgeOldCatalogEvents(tx: Prisma.TransactionClient, now: Date): Promise<number> {
  const before = new Date(now.getTime() - RETENTION_DAYS * 86_400_000);
  const result = await tx.catalogEvent.deleteMany({ where: { createdAt: { lt: before } } });
  return result.count;
}
