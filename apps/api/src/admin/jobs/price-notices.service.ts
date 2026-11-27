import { Injectable, Logger } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { minimumHonorDate } from '../../billing/plan-versions.js';
import { formatLocalDate, localDateOf } from '../../common/zoned-time.js';
import { NotificationsService } from '../../notifications/notifications.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { fromCents } from '../../sales/sale-math.js';
import { PRICE_KEEPING_STATUSES } from '../admin-plan-versions.service.js';

export const PRICE_REMINDER_DAYS = 7;
const longDate = (d: Date) => new Intl.DateTimeFormat('es-BO', { dateStyle: 'long', timeZone: 'UTC' }).format(d);

@Injectable()
export class PriceNoticesService {
  private readonly logger = new Logger(PriceNoticesService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  @Interval('price-notices', 60 * 60_000)
  async tick(): Promise<void> {
    if (process.env['SCHEDULER_ENABLED'] === 'false') return;
    try {
      const sent = await this.run(new Date());
      if (sent) this.logger.log(`Sent ${sent} price change reminders.`);
    } catch (error) {
      this.logger.error(`Price notices job failed: ${String(error)}`);
    }
  }

  async run(now: Date): Promise<number> {
    const settings = await this.prisma.platformSettings.findUniqueOrThrow({ where: { id: 1 }, select: { timezone: true } });
    const today = formatLocalDate(localDateOf(now, settings.timezone));
    const versions = await this.prisma.planVersion.findMany({
      where: {
        supersededAt: { not: null },
        honoredUntil: { gte: new Date(`${today}T00:00:00Z`), lte: new Date(`${minimumHonorDate(today, PRICE_REMINDER_DAYS)}T00:00:00Z`) },
      },
      select: { id: true, priceCents: true, honoredUntil: true, plan: { select: { name: true, priceCents: true } } },
    });
    let sent = 0;
    for (const v of versions) {
      const subs = await this.prisma.subscription.findMany({
        where: { planVersionId: v.id, status: { in: [...PRICE_KEEPING_STATUSES] } },
        select: { tenantId: true },
      });
      for (const s of subs) {
        const created = await this.notifications.notify({
          audience: 'TENANT',
          tenantId: s.tenantId,
          type: 'PRICE_CHANGE_REMINDER',
          dedupeKey: `tenant:price-reminder:${v.id}:${v.honoredUntil!.toISOString().slice(0, 10)}:${s.tenantId}`,
          data: { planName: v.plan.name, amount: fromCents(v.priceCents), newAmount: fromCents(v.plan.priceCents), date: longDate(v.honoredUntil!) },
        });
        if (created) sent++;
      }
    }
    return sent;
  }
}
