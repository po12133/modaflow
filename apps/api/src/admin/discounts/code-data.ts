import { codeShapeProblem } from '../../billing/code-rules.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { checkRange, dbDay, invalidDiscount } from './discount-checks.js';
import type { CodeTermsDto } from './dto.js';

type Db = Prisma.TransactionClient;

/** Validates the terms of a code and returns its plan list without duplicates. */
export async function checkCodeTerms(db: Db, dto: CodeTermsDto, today: string): Promise<string[]> {
  const shape = codeShapeProblem(dto);
  if (shape) throw invalidDiscount(shape.field, shape.message);
  checkRange(dto.startsOn, dto.endsOn, today);
  const planIds = [...new Set(dto.planIds ?? [])];
  const ids = dto.type === 'FREE_PLAN' && dto.giftPlanId ? [...planIds, dto.giftPlanId] : planIds;
  const plans = await db.plan.findMany({ where: { id: { in: ids } }, select: { id: true, isTrial: true, isActive: true } });
  const byId = new Map(plans.map((p) => [p.id, p]));
  if (planIds.some((id) => !byId.has(id))) throw invalidDiscount('planIds', 'Uno de los planes elegidos no existe.');
  if (dto.type !== 'FREE_PLAN' && planIds.some((id) => byId.get(id)?.isTrial))
    throw invalidDiscount(
      'planIds',
      dto.type === 'DISCOUNT' ? 'Los descuentos son para planes de pago.' : 'Los días gratis son para planes pagados, no para la prueba.',
    );
  if (dto.type === 'FREE_PLAN') {
    const gift = dto.giftPlanId ? byId.get(dto.giftPlanId) : undefined;
    if (!gift || gift.isTrial || !gift.isActive) throw invalidDiscount('giftPlanId', 'Elige un plan de pago activo para regalar.');
  }
  return planIds;
}

/** Columns that depend on the code type; fields that do not apply to it are cleared. */
export function codeTermsData(dto: CodeTermsDto, planIds: string[]) {
  const discount = dto.type === 'DISCOUNT';
  return {
    description: dto.description ?? null,
    type: dto.type,
    kind: discount ? (dto.kind ?? null) : null,
    value: discount ? (dto.value ?? null) : null,
    planIds,
    giftPlanId: dto.type === 'FREE_PLAN' ? (dto.giftPlanId ?? null) : null,
    giftDays: discount ? null : (dto.giftDays ?? null),
    giftMonths: dto.type === 'FREE_PLAN' ? (dto.giftMonths ?? null) : null,
    maxPayments: discount ? (dto.maxPayments ?? null) : null,
    commissionPercent: discount && dto.commissionPercent ? dto.commissionPercent : null,
    commissionPayee: discount && dto.commissionPercent ? (dto.commissionPayee?.trim() ?? null) : null,
    maxRedemptions: dto.maxRedemptions ?? null,
    startsOn: dbDay(dto.startsOn),
    endsOn: dbDay(dto.endsOn),
  };
}
