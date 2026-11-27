import { HttpStatus, Injectable } from '@nestjs/common';
import { codeShapeProblem, giftText } from '../../billing/code-rules.js';
import { termsText } from '../../billing/discount-rules.js';
import { AppError } from '../../common/app-error.js';
import { formatLocalDate, localDateOf } from '../../common/zoned-time.js';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AuditService } from '../audit/audit.service.js';
import { checkRange, dbDay, invalidDiscount } from './discount-checks.js';
import type { CreateDiscountCodeDto } from './dto.js';

const iso = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : null);

@Injectable()
export class AdminDiscountCodesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async list() {
    const [codes, plans, usage, gifts] = await Promise.all([
      this.prisma.discountCode.findMany({
        orderBy: { createdAt: 'desc' },
        take: 200,
        include: { giftPlan: { select: { name: true } }, createdBy: { select: { name: true } }, _count: { select: { grants: true } } },
      }),
      this.prisma.plan.findMany({ select: { id: true, name: true } }),
      this.prisma.tenantDiscount.groupBy({ by: ['discountCodeId'], where: { discountCodeId: { not: null } }, _sum: { usedPayments: true } }),
      this.prisma.codeRedemption.groupBy({ by: ['discountCodeId'], where: { status: { not: 'REJECTED' } }, _count: { _all: true } }),
    ]);
    const paid = new Map(usage.map((u) => [u.discountCodeId, u._sum.usedPayments ?? 0]));
    const redeemed = new Map(gifts.map((g) => [g.discountCodeId, g._count._all]));
    const planName = new Map(plans.map((p) => [p.id, p.name]));
    return codes.map(({ _count, giftPlan, createdBy, ...c }) => ({
      ...c,
      startsOn: iso(c.startsOn),
      endsOn: iso(c.endsOn),
      benefit:
        c.type === 'DISCOUNT' && c.kind && c.value
          ? `−${termsText({ kind: c.kind, value: c.value })}`
          : giftText({ giftDays: c.giftDays, giftMonths: c.giftMonths, giftPlanName: giftPlan?.name ?? null }),
      planNames: c.planIds.map((id) => planName.get(id) ?? 'Plan eliminado'),
      createdBy: createdBy?.name ?? null,
      redemptions: c.type === 'DISCOUNT' ? _count.grants : (redeemed.get(c.id) ?? 0),
      paidPayments: paid.get(c.id) ?? 0,
    }));
  }

  async create(dto: CreateDiscountCodeDto, actorId: string, ip: string | null) {
    const settings = await this.prisma.platformSettings.findUniqueOrThrow({ where: { id: 1 }, select: { timezone: true } });
    const shape = codeShapeProblem(dto);
    if (shape) throw invalidDiscount(shape.field, shape.message);
    checkRange(dto.startsOn, dto.endsOn, formatLocalDate(localDateOf(new Date(), settings.timezone)));
    if (await this.prisma.tenant.findUnique({ where: { referralCode: dto.code }, select: { id: true } }))
      throw invalidDiscount('code', 'Ese código ya es el código de invitación de una tienda. Elige otro.');
    const planIds = [...new Set(dto.planIds ?? [])];
    await this.checkPlans(dto, planIds);
    const discount = dto.type === 'DISCOUNT';
    try {
      return await this.prisma.$transaction(async (tx) => {
        const created = await tx.discountCode.create({
          data: {
            code: dto.code,
            description: dto.description ?? null,
            type: dto.type,
            kind: discount ? dto.kind : null,
            value: discount ? dto.value : null,
            planIds,
            giftPlanId: dto.type === 'FREE_PLAN' ? dto.giftPlanId : null,
            giftDays: discount ? null : (dto.giftDays ?? null),
            giftMonths: dto.type === 'FREE_PLAN' ? (dto.giftMonths ?? null) : null,
            maxPayments: discount ? (dto.maxPayments ?? null) : null,
            maxRedemptions: dto.maxRedemptions ?? null,
            startsOn: dbDay(dto.startsOn),
            endsOn: dbDay(dto.endsOn),
            createdById: actorId,
          },
        });
        await this.audit.record(
          { actorId, action: 'DISCOUNT_CODE_CREATED', entityType: 'DiscountCode', entityId: created.id, after: { ...dto, planIds }, ip },
          tx,
        );
        return { id: created.id, code: created.code };
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002')
        throw new AppError(HttpStatus.CONFLICT, 'DISCOUNT_CODE_TAKEN', 'Ya existe un código con ese nombre.');
      throw error;
    }
  }

  async setActive(id: string, isActive: boolean, actorId: string, ip: string | null) {
    return this.prisma.$transaction(async (tx) => {
      const before = await tx.discountCode.findUnique({ where: { id }, select: { isActive: true, code: true } });
      if (!before) throw new AppError(HttpStatus.NOT_FOUND, 'DISCOUNT_NOT_FOUND', 'No se encontró el código.');
      await tx.discountCode.update({ where: { id }, data: { isActive } });
      await this.audit.record(
        {
          actorId,
          action: isActive ? 'DISCOUNT_CODE_ENABLED' : 'DISCOUNT_CODE_DISABLED',
          entityType: 'DiscountCode',
          entityId: id,
          before: { isActive: before.isActive },
          after: { isActive, code: before.code },
          ip,
        },
        tx,
      );
      return { id, isActive };
    });
  }

  private async checkPlans(dto: CreateDiscountCodeDto, planIds: string[]) {
    const ids = dto.type === 'FREE_PLAN' && dto.giftPlanId ? [...planIds, dto.giftPlanId] : planIds;
    const plans = await this.prisma.plan.findMany({ where: { id: { in: ids } }, select: { id: true, isTrial: true, isActive: true } });
    const byId = new Map(plans.map((p) => [p.id, p]));
    if (planIds.some((id) => !byId.has(id))) throw invalidDiscount('planIds', 'Uno de los planes elegidos no existe.');
    if (dto.type === 'DISCOUNT' && planIds.some((id) => byId.get(id)?.isTrial)) throw invalidDiscount('planIds', 'Los descuentos son para planes de pago.');
    if (dto.type === 'FREE_PLAN') {
      const gift = dto.giftPlanId ? byId.get(dto.giftPlanId) : undefined;
      if (!gift || gift.isTrial || !gift.isActive) throw invalidDiscount('giftPlanId', 'Elige un plan de pago activo para regalar.');
    }
  }
}
