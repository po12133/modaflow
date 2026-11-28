import { HttpStatus } from '@nestjs/common';
import { AppError } from '../common/app-error.js';
import type { Prisma } from '../generated/prisma/client.js';

export const paymentInReview = () =>
  new AppError(
    HttpStatus.CONFLICT,
    'PAYMENT_IN_REVIEW',
    'Tu comprobante está en revisión. Si no lo aprobamos podrás elegir otro plan; si necesitas ayuda escribe a soporte.',
  );

/** Cancels the shop's pending payment so a new plan can be chosen; a payment already sent for review stays untouched. */
export async function releaseOpenRequest(tx: Prisma.TransactionClient, tenantId: string): Promise<void> {
  const open = await tx.planChangeRequest.findFirst({ where: { tenantId, status: 'PENDING' }, select: { id: true, submittedAt: true } });
  if (!open) return;
  if (open.submittedAt) throw paymentInReview();
  const released = await tx.planChangeRequest.updateMany({ where: { id: open.id, status: 'PENDING', submittedAt: null }, data: { status: 'CANCELED' } });
  if (released.count === 0) throw paymentInReview();
}
