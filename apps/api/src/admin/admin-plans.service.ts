import { HttpStatus, Injectable } from '@nestjs/common';
import { AuditService } from './audit/audit.service.js';
import { syncLatestVersion } from '../billing/plan-versions.js';
import { AppError } from '../common/app-error.js';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { UpdatePlanDto } from './dto.js';

const isoDay = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : null);

export function invalidPlan(field: string, message: string) {
  return new AppError(HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR', message, { errors: { [field]: [message] } });
}

export async function lockPlan(tx: Prisma.TransactionClient, id: string) {
  const rows = await tx.$queryRaw<{ id: string }[]>`SELECT id FROM plans WHERE id = ${id}::uuid FOR UPDATE`;
  if (!rows[0]) throw new AppError(HttpStatus.NOT_FOUND, 'PLAN_NOT_FOUND', 'No se encontró el plan.');
  return tx.plan.findUniqueOrThrow({ where: { id } });
}

@Injectable()
export class AdminPlansService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async list() {
    const [plans, counts] = await Promise.all([
      this.prisma.plan.findMany({
        orderBy: { sortOrder: 'asc' },
        include: { versions: { orderBy: { version: 'desc' }, take: 1, select: { version: true, code: true } } },
      }),
      this.prisma.subscription.groupBy({ by: ['planId'], _count: true }),
    ]);
    const byPlan = new Map(counts.map((c) => [c.planId, c._count]));
    return plans.map(({ versions, ...p }) => ({
      ...p,
      currentVersion: versions[0]?.version ?? null,
      currentVersionCode: versions[0]?.code ?? null,
      subscriptions: byPlan.get(p.id) ?? 0,
    }));
  }

  async versions(id: string) {
    const rows = await this.prisma.planVersion.findMany({
      where: { planId: id },
      orderBy: { version: 'desc' },
      include: {
        createdBy: { select: { name: true } },
        _count: { select: { subscriptions: true } },
        discounts: {
          where: { canceledAt: null, endsOn: { gte: new Date(Date.now() - 86_400_000) } },
          orderBy: { startsOn: 'asc' },
          select: { id: true, kind: true, value: true, label: true, startsOn: true, endsOn: true },
        },
      },
    });
    return rows.map((v) => ({
      ...v,
      honoredUntil: isoDay(v.honoredUntil),
      discounts: v.discounts.map((d) => ({ ...d, startsOn: isoDay(d.startsOn), endsOn: isoDay(d.endsOn) })),
    }));
  }

  async update(id: string, dto: UpdatePlanDto, actorId: string, ip: string | null) {
    const { reason, ...changes } = dto;
    return this.prisma.$transaction(async (tx) => {
      const before = await lockPlan(tx, id);
      if (before.isTrial && changes.priceCents !== undefined && changes.priceCents > 0)
        throw invalidPlan('priceCents', 'El plan de prueba no puede tener precio.');
      const after = await tx.plan.update({ where: { id }, data: changes });
      const version = await syncLatestVersion(tx, after);
      const keys = Object.keys(changes) as (keyof typeof changes)[];
      await this.audit.record(
        {
          actorId,
          action: 'PLAN_UPDATED',
          entityType: 'Plan',
          entityId: id,
          before: Object.fromEntries(keys.map((k) => [k, before[k]])),
          after: { ...Object.fromEntries(keys.map((k) => [k, after[k]])), versionCode: version.code },
          reason,
          ip,
        },
        tx,
      );
      return { ...after, currentVersionCode: version.code };
    });
  }
}
