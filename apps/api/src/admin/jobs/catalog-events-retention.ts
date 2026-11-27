import type { Prisma } from '../../generated/prisma/client.js';

const RETENTION_DAYS = 400;

/** Catalog and site statistics older than a year and a month are not shown in any report. */
export async function purgeOldCatalogEvents(tx: Prisma.TransactionClient, now: Date): Promise<number> {
  const before = new Date(now.getTime() - RETENTION_DAYS * 86_400_000);
  const events = await tx.catalogEvent.deleteMany({ where: { createdAt: { lt: before } } });
  const visits = await tx.siteVisit.deleteMany({ where: { createdAt: { lt: before } } });
  return events.count + visits.count;
}
