import { HttpStatus } from '@nestjs/common';
import { AppError } from '../common/app-error.js';
import type { DiscountCode, Prisma } from '../generated/prisma/client.js';
import { effectiveStatus } from '../subscriptions/entitlement-rules.js';
import { appliesToPlan, giftOutcome } from './code-rules.js';
import { codeProblem } from './discount-rules.js';

type Tx = Prisma.TransactionClient;

export const invalidCode = (message = 'Ese código no existe o no está disponible.') => new AppError(HttpStatus.BAD_REQUEST, 'DISCOUNT_CODE_INVALID', message);

const USED = 'Ya usaste este código.';

export async function redeemDiscountCode(tx: Tx, tenantId: string, d: DiscountCode, today: string) {
  if (await tx.tenantDiscount.findFirst({ where: { tenantId, discountCodeId: d.id }, select: { id: true } })) throw invalidCode(USED);
  const problem = codeProblem(d, await tx.tenantDiscount.count({ where: { discountCodeId: d.id } }), today);
  if (problem) throw invalidCode(problem);
  if (!d.kind || !d.value) throw invalidCode();
  await tx.tenantDiscount.create({
    data: { tenantId, source: 'CODE', discountCodeId: d.id, kind: d.kind, value: d.value, planIds: d.planIds, paymentsLeft: d.maxPayments },
  });
}

/** Records a free-time code; the admin API applies it to the subscription moments later. */
export async function redeemGiftCode(tx: Tx, tenantId: string, d: DiscountCode, today: string, now: Date) {
  if (d.type === 'DISCOUNT') throw invalidCode();
  if (await tx.codeRedemption.findFirst({ where: { tenantId, discountCodeId: d.id }, select: { id: true } })) throw invalidCode(USED);
  const used = await tx.codeRedemption.count({ where: { discountCodeId: d.id, status: { not: 'REJECTED' } } });
  const problem = codeProblem(d, used, today);
  if (problem) throw invalidCode(problem);
  if (await tx.codeRedemption.count({ where: { tenantId, status: 'PENDING' } }))
    throw invalidCode('Estamos aplicando otro código tuyo. Intenta en unos segundos.');
  const sub = await tx.subscription.findUnique({ where: { tenantId }, include: { plan: true } });
  if (!sub) throw invalidCode('La tienda no tiene una suscripción.');
  if (!appliesToPlan(d.planIds, sub.planId)) throw invalidCode('Este código no aplica a tu plan actual.');
  const outcome = giftOutcome(
    {
      effective: effectiveStatus(sub, now),
      planId: sub.planId,
      planIsTrial: sub.plan.isTrial,
      currentPeriodEnd: sub.currentPeriodEnd,
      scheduledPlanId: sub.scheduledPlanId,
    },
    { type: d.type, giftPlanId: d.giftPlanId, giftDays: d.giftDays, giftMonths: d.giftMonths },
    now,
  );
  if (!outcome.ok) throw invalidCode(outcome.reason);
  await tx.codeRedemption.create({ data: { tenantId, discountCodeId: d.id } });
}
