import { HttpStatus, Injectable } from '@nestjs/common';
import { termsText } from '../../billing/discount-rules.js';
import { AppError } from '../../common/app-error.js';
import { formatLocalDate, localDateOf } from '../../common/zoned-time.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AuditService } from '../audit/audit.service.js';
import { checkRange, checkTerms, dbDay, invalidDiscount } from './discount-checks.js';
import type { CreatePlanDiscountDto, CreatePromotionDto } from './dto.js';

const iso = (d: Date) => d.toISOString().slice(0, 10);

@Injectable()
export class AdminPlanDiscountsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async list() {
    const rows = await this.prisma.planDiscount.findMany({
      orderBy: [{ canceledAt: { sort: 'desc', nulls: 'first' } }, { endsOn: 'desc' }],
      take: 200,
      select: {
        id: true,
        kind: true,
        value: true,
        label: true,
        startsOn: true,
        endsOn: true,
        canceledAt: true,
        createdAt: true,
        planVersion: { select: { code: true, priceCents: true, supersededAt: true, plan: { select: { name: true } } } },
        _count: { select: { requests: true } },
      },
    });
    return rows.map(({ planVersion: v, _count, ...d }) => ({
      ...d,
      startsOn: iso(d.startsOn),
      endsOn: iso(d.endsOn),
      terms: termsText(d),
      planName: v.plan.name,
      versionCode: v.code,
      priceCents: v.priceCents,
      versionReplaced: v.supersededAt !== null,
      requests: _count.requests,
    }));
  }

  async create(dto: CreatePromotionDto, actorId: string, ip: string | null) {
    const settings = await this.prisma.platformSettings.findUniqueOrThrow({ where: { id: 1 }, select: { timezone: true } });
    checkTerms(dto);
    checkRange(dto.startsOn, dto.endsOn, formatLocalDate(localDateOf(new Date(), settings.timezone)));
    const planIds = [...new Set(dto.planIds)];
    return this.prisma.$transaction(async (tx) => {
      const versions = await tx.planVersion.findMany({
        where: { planId: { in: planIds }, supersededAt: null },
        select: { id: true, planId: true, code: true, isTrial: true, priceCents: true },
      });
      if (versions.length !== planIds.length) throw invalidDiscount('planIds', 'Uno de los planes elegidos no existe.');
      for (const v of versions) {
        if (v.isTrial || v.priceCents <= 0) throw invalidDiscount('planIds', 'El plan de prueba no tiene promociones.');
        if (dto.kind === 'AMOUNT' && dto.value >= v.priceCents) throw invalidDiscount('value', `El descuento debe ser menor al precio de ${v.code}.`);
      }
      const created = [];
      for (const v of versions) {
        const row = await tx.planDiscount.create({
          data: {
            planVersionId: v.id,
            kind: dto.kind,
            value: dto.value,
            label: dto.label,
            startsOn: dbDay(dto.startsOn)!,
            endsOn: dbDay(dto.endsOn)!,
            createdById: actorId,
          },
          select: { id: true },
        });
        created.push({ id: row.id, version: v.code });
      }
      const { reason, ...after } = dto;
      await this.audit.record(
        {
          actorId,
          action: 'PLAN_DISCOUNT_CREATED',
          entityType: 'PlanDiscount',
          entityId: created[0]!.id,
          after: { ...after, created },
          reason: reason ?? null,
          ip,
        },
        tx,
      );
      return created;
    });
  }

  /** Payment requests already created keep their amount; the new terms apply to later payments. */
  async update(id: string, dto: CreatePlanDiscountDto, actorId: string, ip: string | null) {
    const settings = await this.prisma.platformSettings.findUniqueOrThrow({ where: { id: 1 }, select: { timezone: true } });
    checkTerms(dto);
    checkRange(dto.startsOn, dto.endsOn, formatLocalDate(localDateOf(new Date(), settings.timezone)));
    return this.prisma.$transaction(async (tx) => {
      const before = await tx.planDiscount.findUnique({
        where: { id },
        include: { planVersion: { select: { code: true, priceCents: true, supersededAt: true } } },
      });
      if (!before) throw new AppError(HttpStatus.NOT_FOUND, 'DISCOUNT_NOT_FOUND', 'No se encontró la promoción.');
      if (before.canceledAt) throw invalidDiscount('id', 'La promoción está cancelada. Crea una nueva.');
      if (before.planVersion.supersededAt) throw invalidDiscount('id', 'El plan tiene una versión nueva: crea la promoción otra vez.');
      if (dto.kind === 'AMOUNT' && dto.value >= before.planVersion.priceCents)
        throw invalidDiscount('value', `El descuento debe ser menor al precio de ${before.planVersion.code}.`);
      const data = { kind: dto.kind, value: dto.value, label: dto.label, startsOn: dbDay(dto.startsOn)!, endsOn: dbDay(dto.endsOn)! };
      await tx.planDiscount.update({ where: { id }, data });
      await this.audit.record(
        {
          actorId,
          action: 'PLAN_DISCOUNT_UPDATED',
          entityType: 'PlanDiscount',
          entityId: id,
          before: { kind: before.kind, value: before.value, label: before.label, startsOn: iso(before.startsOn), endsOn: iso(before.endsOn) },
          after: { ...data, startsOn: dto.startsOn, endsOn: dto.endsOn },
          reason: dto.reason ?? null,
          ip,
        },
        tx,
      );
      return { id };
    });
  }

  async cancel(id: string, actorId: string, ip: string | null) {
    return this.prisma.$transaction(async (tx) => {
      const d = await tx.planDiscount.findUnique({ where: { id }, select: { canceledAt: true, planVersionId: true, label: true } });
      if (!d) throw new AppError(HttpStatus.NOT_FOUND, 'DISCOUNT_NOT_FOUND', 'No se encontró la promoción.');
      if (!d.canceledAt) await tx.planDiscount.update({ where: { id }, data: { canceledAt: new Date() } });
      await this.audit.record(
        { actorId, action: 'PLAN_DISCOUNT_CANCELED', entityType: 'PlanVersion', entityId: d.planVersionId, before: { discountId: id, label: d.label }, ip },
        tx,
      );
      return { id, canceled: true };
    });
  }
}
