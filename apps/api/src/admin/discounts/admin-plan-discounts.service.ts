import { randomUUID } from 'node:crypto';
import { HttpStatus, Injectable } from '@nestjs/common';
import { termsText } from '../../billing/discount-rules.js';
import { AppError } from '../../common/app-error.js';
import { formatLocalDate, localDateOf } from '../../common/zoned-time.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AuditService } from '../audit/audit.service.js';
import { checkRange, checkTerms, dbDay, invalidDiscount } from './discount-checks.js';
import type { CreatePlanDiscountDto, CreatePromotionDto } from './dto.js';

const iso = (d: Date) => d.toISOString().slice(0, 10);
const notFound = () => new AppError(HttpStatus.NOT_FOUND, 'DISCOUNT_NOT_FOUND', 'No se encontró la promoción.');

const ROW_SELECT = {
  id: true,
  groupId: true,
  kind: true,
  value: true,
  label: true,
  startsOn: true,
  endsOn: true,
  canceledAt: true,
  createdAt: true,
  planVersion: { select: { code: true, priceCents: true, supersededAt: true, plan: { select: { name: true } } } },
  _count: { select: { requests: true } },
} as const;

type Row = Prisma.PlanDiscountGetPayload<{ select: typeof ROW_SELECT }>;

function promotionView(rows: Row[]) {
  const first = rows[0]!;
  return {
    id: first.groupId,
    kind: first.kind,
    value: first.value,
    label: first.label,
    terms: termsText(first),
    startsOn: iso(first.startsOn),
    endsOn: iso(first.endsOn),
    canceledAt: rows.every((r) => r.canceledAt) ? first.canceledAt : null,
    createdAt: first.createdAt,
    requests: rows.reduce((sum, r) => sum + r._count.requests, 0),
    deletable: rows.every((r) => r._count.requests === 0),
    plans: rows.map((r) => ({
      discountId: r.id,
      planName: r.planVersion.plan.name,
      versionCode: r.planVersion.code,
      priceCents: r.planVersion.priceCents,
      versionReplaced: r.planVersion.supersededAt !== null,
    })),
  };
}

@Injectable()
export class AdminPlanDiscountsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async list() {
    const rows = await this.prisma.planDiscount.findMany({ orderBy: [{ createdAt: 'desc' }, { id: 'asc' }], take: 300, select: ROW_SELECT });
    const groups = new Map<string, Row[]>();
    for (const r of rows) groups.set(r.groupId, [...(groups.get(r.groupId) ?? []), r]);
    return [...groups.values()].map(promotionView);
  }

  async create(dto: CreatePromotionDto, actorId: string, ip: string | null) {
    await this.checkDates(dto);
    const planIds = [...new Set(dto.planIds)];
    const groupId = randomUUID();
    return this.prisma.$transaction(async (tx) => {
      const versions = await tx.planVersion.findMany({
        where: { planId: { in: planIds }, supersededAt: null },
        select: { id: true, code: true, isTrial: true, priceCents: true },
      });
      if (versions.length !== planIds.length) throw invalidDiscount('planIds', 'Uno de los planes elegidos no existe.');
      if (versions.some((v) => v.isTrial || v.priceCents <= 0)) throw invalidDiscount('planIds', 'El plan de prueba no tiene promociones.');
      this.checkAmount(dto, versions);
      const data = {
        groupId,
        kind: dto.kind,
        value: dto.value,
        label: dto.label,
        startsOn: dbDay(dto.startsOn)!,
        endsOn: dbDay(dto.endsOn)!,
        createdById: actorId,
      };
      await tx.planDiscount.createMany({ data: versions.map((v) => ({ ...data, planVersionId: v.id })) });
      const { reason, ...after } = dto;
      await this.audit.record(
        {
          actorId,
          action: 'PLAN_DISCOUNT_CREATED',
          entityType: 'PlanDiscount',
          entityId: groupId,
          after: { ...after, versions: versions.map((v) => v.code) },
          reason: reason ?? null,
          ip,
        },
        tx,
      );
      return { id: groupId };
    });
  }

  /** Payment requests already created keep their amount; the new terms apply to later payments. */
  async update(groupId: string, dto: CreatePlanDiscountDto, actorId: string, ip: string | null) {
    await this.checkDates(dto);
    return this.prisma.$transaction(async (tx) => {
      const rows = await tx.planDiscount.findMany({ where: { groupId }, select: ROW_SELECT });
      if (rows.length === 0) throw notFound();
      const open = rows.filter((r) => !r.canceledAt && !r.planVersion.supersededAt);
      if (open.length === 0) throw invalidDiscount('id', 'La promoción está cancelada o sus planes tienen una versión nueva. Crea una nueva.');
      this.checkAmount(
        dto,
        open.map((r) => r.planVersion),
      );
      const data = { kind: dto.kind, value: dto.value, label: dto.label, startsOn: dbDay(dto.startsOn)!, endsOn: dbDay(dto.endsOn)! };
      await tx.planDiscount.updateMany({ where: { id: { in: open.map((r) => r.id) } }, data });
      const before = promotionView(rows);
      await this.audit.record(
        {
          actorId,
          action: 'PLAN_DISCOUNT_UPDATED',
          entityType: 'PlanDiscount',
          entityId: groupId,
          before: { kind: before.kind, value: before.value, label: before.label, startsOn: before.startsOn, endsOn: before.endsOn },
          after: { ...data, startsOn: dto.startsOn, endsOn: dto.endsOn },
          reason: dto.reason ?? null,
          ip,
        },
        tx,
      );
      return { id: groupId };
    });
  }

  async cancel(groupId: string, actorId: string, ip: string | null) {
    return this.prisma.$transaction(async (tx) => {
      const first = await tx.planDiscount.findFirst({ where: { groupId }, select: { label: true } });
      if (!first) throw notFound();
      await tx.planDiscount.updateMany({ where: { groupId, canceledAt: null }, data: { canceledAt: new Date() } });
      await this.audit.record(
        { actorId, action: 'PLAN_DISCOUNT_CANCELED', entityType: 'PlanDiscount', entityId: groupId, before: { label: first.label }, ip },
        tx,
      );
      return { id: groupId, canceled: true };
    });
  }

  /** Only promotions no payment request used can be deleted; used ones are canceled instead. */
  async remove(groupId: string, actorId: string, ip: string | null) {
    return this.prisma.$transaction(async (tx) => {
      const rows = await tx.planDiscount.findMany({ where: { groupId }, select: ROW_SELECT });
      if (rows.length === 0) throw notFound();
      const view = promotionView(rows);
      if (!view.deletable) throw new AppError(HttpStatus.CONFLICT, 'DISCOUNT_IN_USE', 'Esta promoción ya se usó en pagos: cancélala en lugar de eliminarla.');
      await tx.planDiscount.deleteMany({ where: { groupId } });
      await this.audit.record(
        {
          actorId,
          action: 'PLAN_DISCOUNT_DELETED',
          entityType: 'PlanDiscount',
          entityId: groupId,
          before: { label: view.label, terms: view.terms, startsOn: view.startsOn, endsOn: view.endsOn, versions: view.plans.map((p) => p.versionCode) },
          ip,
        },
        tx,
      );
      return { id: groupId, deleted: true };
    });
  }

  private async checkDates(dto: CreatePlanDiscountDto) {
    const settings = await this.prisma.platformSettings.findUniqueOrThrow({ where: { id: 1 }, select: { timezone: true } });
    checkTerms(dto);
    checkRange(dto.startsOn, dto.endsOn, formatLocalDate(localDateOf(new Date(), settings.timezone)));
  }

  private checkAmount(dto: CreatePlanDiscountDto, versions: { code: string; priceCents: number }[]) {
    const tooBig = versions.find((v) => dto.kind === 'AMOUNT' && dto.value >= v.priceCents);
    if (tooBig) throw invalidDiscount('value', `El descuento debe ser menor al precio de ${tooBig.code}.`);
  }
}
