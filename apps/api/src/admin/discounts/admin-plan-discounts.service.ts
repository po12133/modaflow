import { HttpStatus, Injectable } from '@nestjs/common';
import { AppError } from '../../common/app-error.js';
import { formatLocalDate, localDateOf } from '../../common/zoned-time.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AuditService } from '../audit/audit.service.js';
import { checkRange, checkTerms, dbDay, invalidDiscount } from './discount-checks.js';
import type { CreatePlanDiscountDto } from './dto.js';

@Injectable()
export class AdminPlanDiscountsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async create(planId: string, versionId: string, dto: CreatePlanDiscountDto, actorId: string, ip: string | null) {
    const settings = await this.prisma.platformSettings.findUniqueOrThrow({ where: { id: 1 }, select: { timezone: true } });
    checkTerms(dto);
    checkRange(dto.startsOn, dto.endsOn, formatLocalDate(localDateOf(new Date(), settings.timezone)));
    return this.prisma.$transaction(async (tx) => {
      const version = await tx.planVersion.findFirst({
        where: { id: versionId, planId },
        select: { code: true, supersededAt: true, isTrial: true, priceCents: true },
      });
      if (!version) throw new AppError(HttpStatus.NOT_FOUND, 'PLAN_NOT_FOUND', 'No se encontró la versión.');
      if (version.supersededAt) throw invalidDiscount('planVersionId', 'Solo la versión vigente puede tener descuentos programados.');
      if (version.isTrial || version.priceCents <= 0) throw invalidDiscount('planVersionId', 'El plan de prueba no tiene descuentos.');
      if (dto.kind === 'AMOUNT' && dto.value >= version.priceCents) throw invalidDiscount('value', 'El descuento debe ser menor al precio del plan.');
      const created = await tx.planDiscount.create({
        data: {
          planVersionId: versionId,
          kind: dto.kind,
          value: dto.value,
          label: dto.label,
          startsOn: dbDay(dto.startsOn)!,
          endsOn: dbDay(dto.endsOn)!,
          createdById: actorId,
        },
      });
      const { reason, ...after } = dto;
      await this.audit.record(
        {
          actorId,
          action: 'PLAN_DISCOUNT_CREATED',
          entityType: 'PlanVersion',
          entityId: versionId,
          after: { ...after, versionCode: version.code, discountId: created.id },
          reason: reason ?? null,
          ip,
        },
        tx,
      );
      return { id: created.id, version: version.code };
    });
  }

  async cancel(id: string, actorId: string, ip: string | null) {
    return this.prisma.$transaction(async (tx) => {
      const d = await tx.planDiscount.findUnique({ where: { id }, select: { canceledAt: true, planVersionId: true, label: true } });
      if (!d) throw new AppError(HttpStatus.NOT_FOUND, 'DISCOUNT_NOT_FOUND', 'No se encontró el descuento.');
      if (!d.canceledAt) await tx.planDiscount.update({ where: { id }, data: { canceledAt: new Date() } });
      await this.audit.record(
        { actorId, action: 'PLAN_DISCOUNT_CANCELED', entityType: 'PlanVersion', entityId: d.planVersionId, before: { discountId: id, label: d.label }, ip },
        tx,
      );
      return { id, canceled: true };
    });
  }
}
