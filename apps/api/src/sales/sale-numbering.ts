import type { Prisma } from '../generated/prisma/client.js';

export async function nextSaleNumber(tx: Prisma.TransactionClient, tenantId: string): Promise<number> {
  const rows = await tx.$queryRaw<{ sale_seq: number }[]>`
    UPDATE tenants SET sale_seq = sale_seq + 1 WHERE id = ${tenantId}::uuid RETURNING sale_seq`;
  return rows[0]!.sale_seq;
}
