import { HttpStatus } from '@nestjs/common';
import { AppError } from '../common/app-error.js';
import type { Prisma } from '../generated/prisma/client.js';

export const paymentInReview = () =>
  new AppError(
    HttpStatus.CONFLICT,
    'PAYMENT_IN_REVIEW',
    'Tienes un pago en revisión. Para elegir otro plan primero cancélalo; los pagos realizados no se devuelven.',
  );

/** A pending payment without receipt is replaced by the new choice; one in review must be canceled by the shop first. */
export async function replaceOpenRequest(db: Prisma.TransactionClient, tenantId: string): Promise<void> {
  const open = await db.planChangeRequest.findFirst({ where: { tenantId, status: 'PENDING' }, select: { id: true, submittedAt: true } });
  if (!open) return;
  if (open.submittedAt) throw paymentInReview();
  const replaced = await db.planChangeRequest.updateMany({ where: { id: open.id, status: 'PENDING', submittedAt: null }, data: { status: 'CANCELED' } });
  if (replaced.count === 0) throw paymentInReview();
}
