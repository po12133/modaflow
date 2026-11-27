import { randomUUID } from 'node:crypto';
import { HttpStatus, Injectable } from '@nestjs/common';
import { AuditService } from '../audit/audit.service.js';
import type { PlatformSettings, Prisma } from '../../generated/prisma/client.js';
import { imageKeys, processProductImage } from '../../images/image-processing.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { StorageService } from '../../storage/storage.service.js';
import type { UpdatePlatformSettingsDto } from './dto/settings.dto.js';
import { isoDay, isRealDay } from '../../billing/qr-validity.js';
import { AppError } from '../../common/app-error.js';
import { MAX_PERCENT } from '../../billing/discount-rules.js';

@Injectable()
export class PlatformSettingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    private readonly audit: AuditService,
  ) {}

  async get(): Promise<PlatformSettings> {
    return this.prisma.platformSettings.findUniqueOrThrow({ where: { id: 1 } });
  }

  async view() {
    const s = await this.get();
    return { ...s, qrExpiresOn: s.qrImageKey ? isoDay(s.qrExpiresOn) : null, qrImageUrl: await this.qrUrl(s.qrImageKey) };
  }

  async update(dto: UpdatePlatformSettingsDto, actorId: string, ip: string | null) {
    const before = await this.get();
    const kind = dto.referralDiscountKind ?? before.referralDiscountKind;
    const value = dto.referralDiscountValue ?? before.referralDiscountValue;
    if (kind === 'PERCENT' && value > MAX_PERCENT)
      throw new AppError(HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR', `El porcentaje máximo es ${MAX_PERCENT} %.`, {
        errors: { referralDiscountValue: [`El porcentaje máximo es ${MAX_PERCENT} %.`] },
      });
    const data: Prisma.PlatformSettingsUpdateInput = Object.assign({ updatedById: actorId }, dto);
    const after = await this.prisma.platformSettings.update({ where: { id: 1 }, data });
    const changed = Object.keys(dto) as (keyof PlatformSettings)[];
    await this.audit.record({
      actorId,
      action: 'SETTINGS_UPDATED',
      entityType: 'PlatformSettings',
      entityId: '1',
      before: Object.fromEntries(changed.map((k) => [k, before[k]])),
      after: Object.fromEntries(changed.map((k) => [k, after[k]])),
      ip,
    });
    return this.view();
  }

  async uploadQr(file: Buffer, actorId: string, ip: string | null) {
    this.storage.assertConfigured();
    const processed = await processProductImage(file);
    const key = `platform/payments/qr-${randomUUID()}`;
    const keys = imageKeys(key);
    await this.storage.put(keys.main, processed.main, processed.contentType);
    await this.storage.put(keys.thumb, processed.thumb, processed.contentType);
    const before = await this.get();
    await this.prisma.platformSettings.update({ where: { id: 1 }, data: { qrImageKey: key, qrExpiresOn: null, updatedById: actorId } });
    await this.audit.record({
      actorId,
      action: 'PAYMENT_QR_UPDATED',
      entityType: 'PlatformSettings',
      entityId: '1',
      before: { qrImageKey: before.qrImageKey },
      after: { qrImageKey: key },
      ip,
    });
    return this.view();
  }

  async setQrExpiry(expiresOn: string | null, actorId: string, ip: string | null) {
    if (expiresOn && !isRealDay(expiresOn)) throw new AppError(HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR', 'Fecha de vencimiento no válida.');
    const before = await this.get();
    if (!before.qrImageKey) throw new AppError(HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR', 'Primero sube el QR general.');
    await this.prisma.platformSettings.update({
      where: { id: 1 },
      data: { qrExpiresOn: expiresOn ? new Date(`${expiresOn}T00:00:00.000Z`) : null, updatedById: actorId },
    });
    await this.audit.record({
      actorId,
      action: 'PAYMENT_QR_EXPIRY_SET',
      entityType: 'PlatformSettings',
      entityId: '1',
      before: { expiresOn: isoDay(before.qrExpiresOn) },
      after: { expiresOn },
      ip,
    });
    return this.view();
  }

  private async qrUrl(key: string | null): Promise<string | null> {
    if (!key) return null;
    try {
      return await this.storage.fileUrl(imageKeys(key).main);
    } catch {
      return null;
    }
  }
}
