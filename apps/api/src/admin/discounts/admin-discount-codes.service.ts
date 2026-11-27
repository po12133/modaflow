import { HttpStatus, Injectable } from '@nestjs/common';
import { termsText } from '../../billing/discount-rules.js';
import { AppError } from '../../common/app-error.js';
import { formatLocalDate, localDateOf } from '../../common/zoned-time.js';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AuditService } from '../audit/audit.service.js';
import { checkRange, checkTerms, dbDay, invalidDiscount } from './discount-checks.js';
import type { CreateDiscountCodeDto } from './dto.js';

const iso = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : null);

@Injectable()
export class AdminDiscountCodesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async list() {
    const [codes, usage] = await Promise.all([
      this.prisma.discountCode.findMany({
        orderBy: { createdAt: 'desc' },
        take: 200,
        include: { plan: { select: { name: true } }, createdBy: { select: { name: true } }, _count: { select: { grants: true } } },
      }),
      this.prisma.tenantDiscount.groupBy({ by: ['discountCodeId'], where: { discountCodeId: { not: null } }, _sum: { usedPayments: true } }),
    ]);
    const paid = new Map(usage.map((u) => [u.discountCodeId, u._sum.usedPayments ?? 0]));
    return codes.map(({ _count, plan, createdBy, ...c }) => ({
      ...c,
      startsOn: iso(c.startsOn),
      endsOn: iso(c.endsOn),
      terms: termsText(c),
      planName: plan?.name ?? null,
      createdBy: createdBy?.name ?? null,
      redemptions: _count.grants,
      paidPayments: paid.get(c.id) ?? 0,
    }));
  }

  async create(dto: CreateDiscountCodeDto, actorId: string, ip: string | null) {
    const settings = await this.prisma.platformSettings.findUniqueOrThrow({ where: { id: 1 }, select: { timezone: true } });
    checkTerms(dto);
    checkRange(dto.startsOn, dto.endsOn, formatLocalDate(localDateOf(new Date(), settings.timezone)));
    if (await this.prisma.tenant.findUnique({ where: { referralCode: dto.code }, select: { id: true } }))
      throw invalidDiscount('code', 'Ese código ya es el código de invitación de una tienda. Elige otro.');
    if (dto.planId) {
      const plan = await this.prisma.plan.findUnique({ where: { id: dto.planId }, select: { isTrial: true } });
      if (!plan || plan.isTrial) throw invalidDiscount('planId', 'Elige un plan de pago.');
    }
    try {
      return await this.prisma.$transaction(async (tx) => {
        const created = await tx.discountCode.create({
          data: {
            code: dto.code,
            description: dto.description ?? null,
            kind: dto.kind,
            value: dto.value,
            planId: dto.planId ?? null,
            maxPayments: dto.maxPayments ?? null,
            maxRedemptions: dto.maxRedemptions ?? null,
            startsOn: dbDay(dto.startsOn),
            endsOn: dbDay(dto.endsOn),
            createdById: actorId,
          },
        });
        await this.audit.record({ actorId, action: 'DISCOUNT_CODE_CREATED', entityType: 'DiscountCode', entityId: created.id, after: { ...dto }, ip }, tx);
        return { id: created.id, code: created.code };
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002')
        throw new AppError(HttpStatus.CONFLICT, 'DISCOUNT_CODE_TAKEN', 'Ya existe un código con ese nombre.');
      throw error;
    }
  }

  async setActive(id: string, isActive: boolean, actorId: string, ip: string | null) {
    return this.prisma.$transaction(async (tx) => {
      const before = await tx.discountCode.findUnique({ where: { id }, select: { isActive: true, code: true } });
      if (!before) throw new AppError(HttpStatus.NOT_FOUND, 'DISCOUNT_NOT_FOUND', 'No se encontró el código.');
      await tx.discountCode.update({ where: { id }, data: { isActive } });
      await this.audit.record(
        {
          actorId,
          action: isActive ? 'DISCOUNT_CODE_ENABLED' : 'DISCOUNT_CODE_DISABLED',
          entityType: 'DiscountCode',
          entityId: id,
          before: { isActive: before.isActive },
          after: { isActive, code: before.code },
          ip,
        },
        tx,
      );
      return { id, isActive };
    });
  }

  async referrals() {
    const rows = await this.prisma.tenantDiscount.findMany({
      where: { source: 'REFERRAL' },
      orderBy: { createdAt: 'desc' },
      take: 100,
      select: {
        id: true,
        createdAt: true,
        usedPayments: true,
        referrerRewardedAt: true,
        referrerRewardDays: true,
        tenant: { select: { id: true, name: true } },
        referrer: { select: { id: true, name: true } },
      },
    });
    return rows;
  }
}
