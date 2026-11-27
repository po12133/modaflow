import { Injectable } from '@nestjs/common';
import { isHonored } from '../../billing/plan-versions.js';
import { isoDay } from '../../billing/qr-validity.js';
import { formatLocalDate, localDateOf } from '../../common/zoned-time.js';
import { PrismaService } from '../../prisma/prisma.service.js';

export interface QrReminder {
  scope: 'PLAN' | 'GENERAL' | 'DISCOUNTS' | 'PLAN_CHANGE';
  planCode: string | null;
  versionCode: string | null;
  name: string;
  expiresOn: string | null;
  daysLeft: number | null;
}

const daysBetween = (from: string, to: string) => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);

@Injectable()
export class QrRemindersService {
  constructor(private readonly prisma: PrismaService) {}

  async due(windowDays: number): Promise<QrReminder[]> {
    const [settings, versions] = await Promise.all([
      this.prisma.platformSettings.findUniqueOrThrow({
        where: { id: 1 },
        select: {
          timezone: true,
          qrImageKey: true,
          qrExpiresOn: true,
          discountQrKey: true,
          discountQrExpiresOn: true,
          planChangeQrKey: true,
          planChangeQrExpiresOn: true,
        },
      }),
      this.prisma.planVersion.findMany({
        where: { isTrial: false, priceCents: { gt: 0 }, paymentQrKey: { not: null } },
        orderBy: [{ plan: { sortOrder: 'asc' } }, { version: 'desc' }],
        select: { code: true, name: true, supersededAt: true, honoredUntil: true, paymentQrExpiresOn: true, plan: { select: { code: true } } },
      }),
    ]);
    const today = formatLocalDate(localDateOf(new Date(), settings.timezone));
    const entry = (scope: QrReminder['scope'], planCode: string | null, versionCode: string | null, name: string, expires: Date | null): QrReminder => {
      const expiresOn = isoDay(expires);
      return { scope, planCode, versionCode, name, expiresOn, daysLeft: expiresOn ? daysBetween(today, expiresOn) : null };
    };
    const all = [
      ...versions.filter((v) => isHonored(v, today)).map((v) => entry('PLAN', v.plan.code, v.code, `${v.name} (${v.code})`, v.paymentQrExpiresOn)),
      ...(settings.qrImageKey ? [entry('GENERAL', null, null, 'QR general', settings.qrExpiresOn)] : []),
      ...(settings.discountQrKey ? [entry('DISCOUNTS', null, null, 'QR de descuentos', settings.discountQrExpiresOn)] : []),
      ...(settings.planChangeQrKey ? [entry('PLAN_CHANGE', null, null, 'QR de cambios de plan', settings.planChangeQrExpiresOn)] : []),
    ];
    return all.filter((q) => q.daysLeft === null || q.daysLeft <= windowDays);
  }
}
