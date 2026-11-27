import { randomUUID } from 'node:crypto';
import { HttpStatus, Injectable } from '@nestjs/common';
import { AppError } from '../../common/app-error.js';
import { DEFAULT_TIMEZONE, formatLocalDate, localDateOf } from '../../common/zoned-time.js';
import { imageKeys, processProductImage } from '../../images/image-processing.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { StorageService } from '../../storage/storage.service.js';
import { isHonored } from '../../billing/plan-versions.js';
import { isoDay, isRealDay } from '../../billing/qr-validity.js';
import { AuditService } from '../audit/audit.service.js';

const VERSION_SELECT = {
  id: true,
  code: true,
  version: true,
  name: true,
  priceCents: true,
  billingPeriod: true,
  supersededAt: true,
  honoredUntil: true,
  paymentQrKey: true,
  paymentQrExpiresOn: true,
  plan: { select: { code: true, name: true, currency: true, isActive: true, sortOrder: true } },
  _count: { select: { subscriptions: true } },
} as const;

@Injectable()
export class PlanPaymentQrService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    private readonly audit: AuditService,
  ) {}

  async list() {
    const today = formatLocalDate(localDateOf(new Date(), DEFAULT_TIMEZONE));
    const rows = await this.prisma.planVersion.findMany({
      where: { isTrial: false, priceCents: { gt: 0 } },
      orderBy: [{ plan: { sortOrder: 'asc' } }, { version: 'desc' }],
      select: VERSION_SELECT,
    });
    const shown = rows.filter((v) => !v.supersededAt || v.paymentQrKey || (isHonored(v, today) && v._count.subscriptions > 0));
    return Promise.all(
      shown.map(async ({ plan, _count, supersededAt, honoredUntil, paymentQrKey, paymentQrExpiresOn, ...v }) => ({
        ...v,
        planCode: plan.code,
        planName: plan.name,
        currency: plan.currency,
        isActive: plan.isActive,
        isCurrent: !supersededAt,
        isChargeable: isHonored({ supersededAt, honoredUntil }, today),
        honoredUntil: isoDay(honoredUntil),
        subscriptions: _count.subscriptions,
        qrExpiresOn: paymentQrKey ? isoDay(paymentQrExpiresOn) : null,
        qrImageUrl: await this.url(paymentQrKey),
      })),
    );
  }

  async upload(versionId: string, file: Buffer, actorId: string, ip: string | null) {
    const version = await this.payable(versionId);
    this.storage.assertConfigured();
    const processed = await processProductImage(file);
    const key = `platform/payments/qr-${version.code.toLowerCase()}-${randomUUID()}`;
    const keys = imageKeys(key);
    await this.storage.put(keys.main, processed.main, processed.contentType);
    await this.storage.put(keys.thumb, processed.thumb, processed.contentType);
    await this.prisma.planVersion.update({ where: { id: version.id }, data: { paymentQrKey: key, paymentQrExpiresOn: null } });
    await this.audit.record({
      actorId,
      action: 'PLAN_PAYMENT_QR_UPDATED',
      entityType: 'PlanVersion',
      entityId: version.id,
      before: { versionCode: version.code, paymentQrKey: version.paymentQrKey },
      after: { versionCode: version.code, paymentQrKey: key },
      ip,
    });
    await this.discard(version.paymentQrKey);
    return this.list();
  }

  async remove(versionId: string, actorId: string, ip: string | null) {
    const version = await this.payable(versionId);
    if (!version.paymentQrKey) return this.list();
    await this.prisma.planVersion.update({ where: { id: version.id }, data: { paymentQrKey: null, paymentQrExpiresOn: null } });
    await this.audit.record({
      actorId,
      action: 'PLAN_PAYMENT_QR_REMOVED',
      entityType: 'PlanVersion',
      entityId: version.id,
      before: { versionCode: version.code, paymentQrKey: version.paymentQrKey },
      after: { versionCode: version.code, paymentQrKey: null },
      ip,
    });
    await this.discard(version.paymentQrKey);
    return this.list();
  }

  async setExpiry(versionId: string, expiresOn: string | null, actorId: string, ip: string | null) {
    if (expiresOn && !isRealDay(expiresOn)) throw new AppError(HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR', 'Fecha de vencimiento no válida.');
    const version = await this.payable(versionId);
    if (!version.paymentQrKey) throw new AppError(HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR', 'Primero sube el QR de esta versión.');
    const after = expiresOn ? new Date(`${expiresOn}T00:00:00.000Z`) : null;
    await this.prisma.planVersion.update({ where: { id: version.id }, data: { paymentQrExpiresOn: after } });
    await this.audit.record({
      actorId,
      action: 'PLAN_PAYMENT_QR_EXPIRY_SET',
      entityType: 'PlanVersion',
      entityId: version.id,
      before: { versionCode: version.code, expiresOn: isoDay(version.paymentQrExpiresOn) },
      after: { versionCode: version.code, expiresOn },
      ip,
    });
    return this.list();
  }

  private async payable(versionId: string) {
    const version = await this.prisma.planVersion.findUnique({
      where: { id: versionId },
      select: { id: true, code: true, isTrial: true, priceCents: true, paymentQrKey: true, paymentQrExpiresOn: true },
    });
    if (!version || version.isTrial || version.priceCents <= 0)
      throw new AppError(HttpStatus.NOT_FOUND, 'PLAN_NOT_FOUND', 'Esa versión del plan no se cobra con QR.');
    return version;
  }

  private async discard(key: string | null) {
    if (key) await this.storage.deleteMany(Object.values(imageKeys(key))).catch(() => undefined);
  }

  private async url(key: string | null): Promise<string | null> {
    if (!key) return null;
    return this.storage.fileUrl(imageKeys(key).main).catch(() => null);
  }
}
