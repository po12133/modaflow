import { Injectable } from '@nestjs/common';
import { isoDay } from '../../billing/qr-validity.js';
import { formatLocalDate, localDateOf } from '../../common/zoned-time.js';
import { PrismaService } from '../../prisma/prisma.service.js';

export interface QrReminder {
  scope: 'PLAN' | 'GENERAL';
  planCode: string | null;
  name: string;
  expiresOn: string | null;
  daysLeft: number | null;
}

const daysBetween = (from: string, to: string) => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);

@Injectable()
export class QrRemindersService {
  constructor(private readonly prisma: PrismaService) {}

  async due(windowDays: number): Promise<QrReminder[]> {
    const [settings, plans] = await Promise.all([
      this.prisma.platformSettings.findUniqueOrThrow({ where: { id: 1 }, select: { timezone: true, qrImageKey: true, qrExpiresOn: true } }),
      this.prisma.plan.findMany({
        where: { isTrial: false, priceCents: { gt: 0 }, paymentQrKey: { not: null } },
        orderBy: { sortOrder: 'asc' },
        select: { code: true, name: true, paymentQrExpiresOn: true },
      }),
    ]);
    const today = formatLocalDate(localDateOf(new Date(), settings.timezone));
    const entry = (scope: QrReminder['scope'], planCode: string | null, name: string, expires: Date | null): QrReminder => {
      const expiresOn = isoDay(expires);
      return { scope, planCode, name, expiresOn, daysLeft: expiresOn ? daysBetween(today, expiresOn) : null };
    };
    const all = [
      ...plans.map((p) => entry('PLAN', p.code, p.name, p.paymentQrExpiresOn)),
      ...(settings.qrImageKey ? [entry('GENERAL', null, 'QR general', settings.qrExpiresOn)] : []),
    ];
    return all.filter((q) => q.daysLeft === null || q.daysLeft <= windowDays);
  }
}
