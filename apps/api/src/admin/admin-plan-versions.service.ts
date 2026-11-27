import { HttpStatus, Injectable } from '@nestjs/common';
import { minimumHonorDate, snapshotPlan } from '../billing/plan-versions.js';
import { AppError } from '../common/app-error.js';
import { formatLocalDate, localDateOf } from '../common/zoned-time.js';
import type { Prisma } from '../generated/prisma/client.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { fromCents } from '../sales/sale-math.js';
import { invalidPlan, lockPlan } from './admin-plans.service.js';
import { AuditService } from './audit/audit.service.js';
import type { HonorVersionDto, NewPlanVersionDto } from './dto.js';

type Tx = Prisma.TransactionClient;
const isoDay = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : null);
const longDate = (day: string) => new Intl.DateTimeFormat('es-BO', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${day}T00:00:00Z`));
export const PRICE_KEEPING_STATUSES = ['ACTIVE', 'EXPIRED'] as const;

@Injectable()
export class AdminPlanVersionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly notifications: NotificationsService,
  ) {}

  private async checkDate(tx: Tx, day: string) {
    const settings = await tx.platformSettings.findUniqueOrThrow({ where: { id: 1 }, select: { priceNoticeDays: true, timezone: true } });
    const min = minimumHonorDate(formatLocalDate(localDateOf(new Date(), settings.timezone)), settings.priceNoticeDays);
    if (day < min) throw invalidPlan('honoredUntil', `Con el aviso mínimo de ${settings.priceNoticeDays} días, la fecha debe ser el ${min} o después.`);
  }

  async create(planId: string, dto: NewPlanVersionDto, actorId: string, ip: string | null) {
    const { reason, keepPrevious, honoredUntil, ...changes } = dto;
    if (keepPrevious === 'UNTIL' && !honoredUntil) throw invalidPlan('honoredUntil', 'Indica hasta qué fecha conservan su precio.');
    return this.prisma.$transaction(async (tx) => {
      const before = await lockPlan(tx, planId);
      if (before.isTrial) throw invalidPlan('priceCents', 'El plan de prueba no tiene versiones de precio.');
      const until = keepPrevious === 'UNTIL' ? honoredUntil! : null;
      if (until) await this.checkDate(tx, until);
      const previous = await tx.planVersion.findFirstOrThrow({ where: { planId }, orderBy: { version: 'desc' } });
      await tx.planVersion.update({
        where: { id: previous.id },
        data: { supersededAt: new Date(), honoredUntil: until ? new Date(`${until}T00:00:00Z`) : null },
      });
      const after = await tx.plan.update({ where: { id: planId }, data: changes });
      const created = await snapshotPlan(tx, after, actorId);
      const notified = until ? await this.notify(tx, previous.id, after.name, fromCents(previous.priceCents), fromCents(after.priceCents), until) : 0;
      await this.audit.record(
        {
          actorId,
          action: 'PLAN_VERSIONED',
          entityType: 'Plan',
          entityId: planId,
          before: { versionCode: previous.code, priceCents: previous.priceCents },
          after: { versionCode: created.code, priceCents: created.priceCents, previousHonoredUntil: until, notified },
          reason,
          ip,
        },
        tx,
      );
      return { version: created.code, previous: previous.code, honoredUntil: until, notified };
    });
  }

  async setHonor(planId: string, versionId: string, dto: HonorVersionDto, actorId: string, ip: string | null) {
    const until = dto.honoredUntil || null;
    return this.prisma.$transaction(async (tx) => {
      const plan = await lockPlan(tx, planId);
      const version = await tx.planVersion.findFirst({ where: { id: versionId, planId } });
      if (!version) throw new AppError(HttpStatus.NOT_FOUND, 'PLAN_NOT_FOUND', 'No se encontró la versión.');
      if (!version.supersededAt) throw invalidPlan('honoredUntil', 'Esta es la versión vigente: su precio se aplica a todos.');
      const previous = isoDay(version.honoredUntil);
      const shortens = until !== null && (previous === null || until < previous);
      if (shortens) await this.checkDate(tx, until);
      await tx.planVersion.update({ where: { id: versionId }, data: { honoredUntil: until ? new Date(`${until}T00:00:00Z`) : null } });
      const notified =
        until && until !== previous ? await this.notify(tx, versionId, plan.name, fromCents(version.priceCents), fromCents(plan.priceCents), until) : 0;
      await this.audit.record(
        {
          actorId,
          action: 'PLAN_VERSION_HONOR_SET',
          entityType: 'PlanVersion',
          entityId: versionId,
          before: { honoredUntil: previous },
          after: { honoredUntil: until, notified },
          reason: dto.reason,
          ip,
        },
        tx,
      );
      return { version: version.code, honoredUntil: until, notified };
    });
  }

  private async notify(tx: Tx, versionId: string, planName: string, amount: string, newAmount: string, until: string) {
    const subs = await tx.subscription.findMany({
      where: { planVersionId: versionId, status: { in: [...PRICE_KEEPING_STATUSES] } },
      select: { tenantId: true },
    });
    for (const s of subs) {
      await this.notifications.notify(
        {
          audience: 'TENANT',
          tenantId: s.tenantId,
          type: 'PRICE_CHANGE_SCHEDULED',
          dedupeKey: `tenant:price:${versionId}:${until}:${s.tenantId}`,
          data: { planName, amount, newAmount, date: longDate(until) },
        },
        tx,
      );
    }
    return subs.length;
  }
}
