import { Injectable } from '@nestjs/common';
import { imageKeys } from '../images/image-processing.js';
import { DEFAULT_TIMEZONE, formatLocalDate, localDateOf } from '../common/zoned-time.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { StorageService } from '../storage/storage.service.js';
import { quoteFor } from './discount-quote.js';
import { chargeableVersion, latestVersion } from './plan-versions.js';
import { qrUsable } from './qr-validity.js';

export interface PaymentQrTarget {
  tenantId: string;
  planCode?: string;
  requestId?: string;
}

interface VersionQr {
  paymentQrKey: string | null;
  paymentQrExpiresOn: Date | null;
}

@Injectable()
export class PaymentInfoService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  async paymentInfo(target?: PaymentQrTarget) {
    const [s, version] = await Promise.all([this.prisma.platformSettings.findUniqueOrThrow({ where: { id: 1 } }), target ? this.versionQr(target) : null]);
    const today = formatLocalDate(localDateOf(new Date(), s.timezone));
    const qrKey =
      version && qrUsable(version.paymentQrKey, version.paymentQrExpiresOn, today)
        ? version.paymentQrKey
        : qrUsable(s.qrImageKey, s.qrExpiresOn, today)
          ? s.qrImageKey
          : null;
    return {
      methods: [...(s.qrEnabled ? ['QR' as const] : []), ...(s.transferEnabled ? ['TRANSFER' as const] : [])],
      accountHolder: s.accountHolder,
      bankName: s.bankName,
      accountNumber: s.transferEnabled ? s.accountNumber : null,
      accountType: s.transferEnabled ? s.accountType : null,
      instructions: s.paymentInstructions,
      qrImageUrl: s.qrEnabled && qrKey ? await this.storage.fileUrl(imageKeys(qrKey).main).catch(() => null) : null,
      supportWhatsapp: s.supportWhatsapp,
      currency: s.currency,
    };
  }

  private async versionQr({ tenantId, planCode, requestId }: PaymentQrTarget): Promise<VersionQr | null> {
    if (requestId) {
      const request = await this.prisma.planChangeRequest.findFirst({
        where: { id: requestId, tenantId },
        select: { discountSource: true, planVersion: { select: { paymentQrKey: true, paymentQrExpiresOn: true } }, toPlan: { select: { code: true } } },
      });
      if (request?.discountSource) return null;
      if (request?.planVersion) return request.planVersion;
      planCode = request?.toPlan.code;
    }
    if (!planCode) return null;
    const [plan, sub] = await Promise.all([
      this.prisma.plan.findUnique({ where: { code: planCode }, select: { id: true } }),
      this.prisma.subscription.findUnique({ where: { tenantId }, select: { planVersion: true } }),
    ]);
    if (!plan) return null;
    const today = formatLocalDate(localDateOf(new Date(), DEFAULT_TIMEZONE));
    const version = chargeableVersion(sub?.planVersion ?? null, plan.id, await latestVersion(this.prisma, plan.id), today);
    return (await quoteFor(this.prisma, tenantId, version, today)).discount ? null : version;
  }
}
