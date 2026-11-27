import type { Prisma } from '../generated/prisma/client.js';

export const MOVEMENT_INCLUDE = {
  product: { select: { id: true, name: true, sku: true } },
  variant: { select: { id: true, sku: true, size: true, color: true } },
  user: { select: { name: true } },
} satisfies Prisma.InventoryMovementInclude;

export type MovementRow = Prisma.InventoryMovementGetPayload<{ include: typeof MOVEMENT_INCLUDE }>;

export function endOfDay(date: string): Date {
  const d = new Date(date);
  return /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(d.getTime() + 24 * 60 * 60 * 1000 - 1) : d;
}

export function toMovementView(m: MovementRow) {
  return {
    id: m.id,
    type: m.type,
    quantity: m.quantity,
    stockBefore: m.stockBefore,
    stockAfter: m.stockAfter,
    reason: m.reason,
    reference: m.reference,
    product: m.product,
    variant: m.variant,
    user: m.user.name,
    createdAt: m.createdAt,
  };
}
