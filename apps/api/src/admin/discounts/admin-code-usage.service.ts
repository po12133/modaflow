import { Injectable } from '@nestjs/common';
import { giftText } from '../../billing/code-rules.js';
import { termsText } from '../../billing/discount-rules.js';
import { PrismaService } from '../../prisma/prisma.service.js';

const LIMIT = 150;
const tenantRef = { select: { id: true, name: true } } as const;

export type UsageKind = 'DISCOUNT' | 'REFERRAL' | 'GIFT';

export interface CodeUsageRow {
  id: string;
  kind: UsageKind;
  code: string;
  benefit: string;
  createdAt: Date;
  tenant: { id: string; name: string };
  referrer: { id: string; name: string } | null;
  status: string;
}

function referralStatus(rewardedAt: Date | null, days: number | null): string {
  if (!rewardedAt) return 'Todavía no paga su primer plan';
  return days ? `Pagó su plan · ${days} días gratis para quien invitó` : 'Pagó su plan · sin días gratis para quien invitó';
}

function giftStatus(status: string, note: string | null, periodEnd: Date | null): string {
  if (status === 'PENDING') return 'Aplicándose';
  if (status === 'REJECTED') return `No se aplicó${note ? `: ${note}` : ''}`;
  return periodEnd ? `Aplicado · hasta el ${periodEnd.toISOString().slice(0, 10)}` : 'Aplicado';
}

@Injectable()
export class AdminCodeUsageService {
  constructor(private readonly prisma: PrismaService) {}

  async list(): Promise<CodeUsageRow[]> {
    const [grants, gifts] = await Promise.all([
      this.prisma.tenantDiscount.findMany({
        orderBy: { createdAt: 'desc' },
        take: LIMIT,
        select: {
          id: true,
          source: true,
          kind: true,
          value: true,
          paymentsLeft: true,
          usedPayments: true,
          createdAt: true,
          referrerRewardedAt: true,
          referrerRewardDays: true,
          tenant: tenantRef,
          referrer: { select: { id: true, name: true, referralCode: true } },
          discountCode: { select: { code: true } },
        },
      }),
      this.prisma.codeRedemption.findMany({
        orderBy: { createdAt: 'desc' },
        take: LIMIT,
        select: {
          id: true,
          status: true,
          note: true,
          createdAt: true,
          tenant: tenantRef,
          period: { select: { periodEnd: true } },
          discountCode: { select: { code: true, giftDays: true, giftMonths: true, giftPlan: { select: { name: true } } } },
        },
      }),
    ]);
    const discountRows = grants.map((g): CodeUsageRow => {
      const referral = g.source === 'REFERRAL';
      const { referralCode, ...referrer } = g.referrer ?? { referralCode: null, id: '', name: '' };
      return {
        id: g.id,
        kind: referral ? 'REFERRAL' : 'DISCOUNT',
        code: g.discountCode?.code ?? referralCode ?? 'Invitación',
        benefit: `−${termsText(g)} · ${g.usedPayments} ${g.usedPayments === 1 ? 'pago' : 'pagos'} con descuento`,
        createdAt: g.createdAt,
        tenant: g.tenant,
        referrer: g.referrer ? referrer : null,
        status: referral ? referralStatus(g.referrerRewardedAt, g.referrerRewardDays) : g.paymentsLeft === 0 ? 'Descuento usado' : 'Descuento disponible',
      };
    });
    const giftRows = gifts.map((r): CodeUsageRow => ({
      id: r.id,
      kind: 'GIFT',
      code: r.discountCode.code,
      benefit: giftText({ giftDays: r.discountCode.giftDays, giftMonths: r.discountCode.giftMonths, giftPlanName: r.discountCode.giftPlan?.name ?? null }),
      createdAt: r.createdAt,
      tenant: r.tenant,
      referrer: null,
      status: giftStatus(r.status, r.note, r.period?.periodEnd ?? null),
    }));
    return [...discountRows, ...giftRows].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).slice(0, LIMIT);
  }
}
