import { Injectable } from '@nestjs/common';
import { imageKeys } from '../images/image-processing.js';
import { DEFAULT_TIMEZONE, formatLocalDate, localDateOf } from '../common/zoned-time.js';
import type { PlatformSettings } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { StorageService } from '../storage/storage.service.js';
import { quoteFor } from './discount-quote.js';
import { QR_SLOT_FIELDS, qrSourceFor, type QrSource } from './payment-qr-slots.js';
import { chargeableVersion, latestVersion } from './plan-versions.js';
import { qrUsable } from './qr-validity.js';

export interface PaymentQrTarget {
  tenantId: string;
  planCode?: string;
  requestId?: string;
}

interface QrCandidate {
  key: string | null;
  expiresOn: Date | null;
}

interface QrChoice {
  source: QrSource;
  version: { paymentQrKey: string | null; paymentQrExpiresOn: Date | null } | null;
}

function candidatesFor(s: PlatformSettings, choice: QrChoice | null): QrCandidate[] {
  const list: QrCandidate[] = [];
  if (choice?.source === 'version' && choice.version) list.push({ key: choice.version.paymentQrKey, expiresOn: choice.version.paymentQrExpiresOn });
  if (choice && choice.source !== 'version') {
    const f = QR_SLOT_FIELDS[choice.source];
    list.push({ key: s[f.key], expiresOn: s[f.expiresOn] });
  }
  list.push({ key: s.qrImageKey, expiresOn: s.qrExpiresOn });
  return list;
}

@Injectable()
export class PaymentInfoService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  async paymentInfo(target?: PaymentQrTarget) {
    const [s, choice] = await Promise.all([this.prisma.platformSettings.findUniqueOrThrow({ where: { id: 1 } }), target ? this.qrChoice(target) : null]);
    const today = formatLocalDate(localDateOf(new Date(), s.timezone));
    const qrKey = candidatesFor(s, choice).find((c) => qrUsable(c.key, c.expiresOn, today))?.key ?? null;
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

  private async qrChoice({ tenantId, planCode, requestId }: PaymentQrTarget): Promise<QrChoice | null> {
    if (requestId) {
      const request = await this.prisma.planChangeRequest.findFirst({
        where: { id: requestId, tenantId },
        select: { discountSource: true, chargeKind: true, planVersion: { select: { paymentQrKey: true, paymentQrExpiresOn: true } } },
      });
      if (!request) return null;
      return { source: qrSourceFor({ hasDiscount: request.discountSource !== null, chargeKind: request.chargeKind }), version: request.planVersion };
    }
    if (!planCode) return null;
    const [plan, sub] = await Promise.all([
      this.prisma.plan.findUnique({ where: { code: planCode }, select: { id: true } }),
      this.prisma.subscription.findUnique({ where: { tenantId }, select: { planVersion: true } }),
    ]);
    if (!plan) return null;
    const today = formatLocalDate(localDateOf(new Date(), DEFAULT_TIMEZONE));
    const version = chargeableVersion(sub?.planVersion ?? null, plan.id, await latestVersion(this.prisma, plan.id), today);
    const { discount } = await quoteFor(this.prisma, tenantId, version, today);
    return { source: qrSourceFor({ hasDiscount: discount !== null, chargeKind: 'FULL' }), version };
  }
}
