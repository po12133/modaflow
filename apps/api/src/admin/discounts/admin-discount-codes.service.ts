import { HttpStatus, Injectable } from '@nestjs/common';
import { giftText } from '../../billing/code-rules.js';
import { termsText } from '../../billing/discount-rules.js';
import { AppError } from '../../common/app-error.js';
import { formatLocalDate, localDateOf } from '../../common/zoned-time.js';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AuditService } from '../audit/audit.service.js';
import { checkCodeTerms, codeTermsData } from './code-data.js';
import { invalidDiscount } from './discount-checks.js';
import type { CodeTermsDto, CreateDiscountCodeDto } from './dto.js';

const iso = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : null);

@Injectable()
export class AdminDiscountCodesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async list() {
    const [codes, plans, usage, gifts] = await Promise.all([
      this.prisma.discountCode.findMany({
        orderBy: { createdAt: 'desc' },
        take: 200,
        include: { giftPlan: { select: { name: true } }, createdBy: { select: { name: true } }, _count: { select: { grants: true, redemptions: true } } },
      }),
      this.prisma.plan.findMany({ select: { id: true, name: true } }),
      this.prisma.tenantDiscount.groupBy({ by: ['discountCodeId'], where: { discountCodeId: { not: null } }, _sum: { usedPayments: true } }),
      this.prisma.codeRedemption.groupBy({ by: ['discountCodeId'], where: { status: { not: 'REJECTED' } }, _count: { _all: true } }),
    ]);
    const paid = new Map(usage.map((u) => [u.discountCodeId, u._sum.usedPayments ?? 0]));
    const redeemed = new Map(gifts.map((g) => [g.discountCodeId, g._count._all]));
    const planName = new Map(plans.map((p) => [p.id, p.name]));
    return codes.map(({ _count, giftPlan, createdBy, ...c }) => ({
      ...c,
      startsOn: iso(c.startsOn),
      endsOn: iso(c.endsOn),
      benefit:
        c.type === 'DISCOUNT' && c.kind && c.value
          ? `−${termsText({ kind: c.kind, value: c.value })}`
          : giftText({ giftDays: c.giftDays, giftMonths: c.giftMonths, giftPlanName: giftPlan?.name ?? null }),
      planNames: c.planIds.map((id) => planName.get(id) ?? 'Plan eliminado'),
      createdBy: createdBy?.name ?? null,
      redemptions: c.type === 'DISCOUNT' ? _count.grants : (redeemed.get(c.id) ?? 0),
      deletable: _count.grants + _count.redemptions === 0,
      paidPayments: paid.get(c.id) ?? 0,
    }));
  }

  async create(dto: CreateDiscountCodeDto, actorId: string, ip: string | null) {
    const planIds = await checkCodeTerms(this.prisma, dto, await this.today());
    if (await this.prisma.tenant.findUnique({ where: { referralCode: dto.code }, select: { id: true } }))
      throw invalidDiscount('code', 'Ese código ya es el código de invitación de una tienda. Elige otro.');
    try {
      return await this.prisma.$transaction(async (tx) => {
        const created = await tx.discountCode.create({ data: { code: dto.code, ...codeTermsData(dto, planIds), createdById: actorId } });
        await this.audit.record(
          { actorId, action: 'DISCOUNT_CODE_CREATED', entityType: 'DiscountCode', entityId: created.id, after: { ...dto, planIds }, ip },
          tx,
        );
        return { id: created.id, code: created.code };
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002')
        throw new AppError(HttpStatus.CONFLICT, 'DISCOUNT_CODE_TAKEN', 'Ya existe un código con ese nombre.');
      throw error;
    }
  }

  /** Shops that already redeemed the code keep the terms they got; the new terms apply to later redemptions. */
  async update(id: string, dto: CodeTermsDto, actorId: string, ip: string | null) {
    const before = await this.prisma.discountCode.findUnique({ where: { id } });
    if (!before) throw new AppError(HttpStatus.NOT_FOUND, 'DISCOUNT_NOT_FOUND', 'No se encontró el código.');
    if (before.type !== dto.type) throw invalidDiscount('type', 'El tipo de un código no se puede cambiar. Crea un código nuevo.');
    const planIds = await checkCodeTerms(this.prisma, dto, await this.today());
    const used =
      before.type === 'DISCOUNT'
        ? await this.prisma.tenantDiscount.count({ where: { discountCodeId: id } })
        : await this.prisma.codeRedemption.count({ where: { discountCodeId: id, status: { not: 'REJECTED' } } });
    if (dto.maxRedemptions && dto.maxRedemptions < used)
      throw invalidDiscount('maxRedemptions', `Ya lo canjearon ${used} tiendas: el máximo no puede ser menor.`);
    return this.prisma.$transaction(async (tx) => {
      const data = codeTermsData(dto, planIds);
      await tx.discountCode.update({ where: { id }, data });
      const changed = (Object.keys(data) as (keyof typeof data)[]).filter((k) => JSON.stringify(before[k]) !== JSON.stringify(data[k]));
      await this.audit.record(
        {
          actorId,
          action: 'DISCOUNT_CODE_UPDATED',
          entityType: 'DiscountCode',
          entityId: id,
          before: Object.fromEntries(changed.map((k) => [k, before[k]])),
          after: Object.fromEntries(changed.map((k) => [k, data[k]])),
          ip,
        },
        tx,
      );
      return { id, code: before.code };
    });
  }

  /** Only codes no shop redeemed can be deleted; used ones are deactivated instead. */
  async remove(id: string, actorId: string, ip: string | null) {
    return this.prisma.$transaction(async (tx) => {
      const code = await tx.discountCode.findUnique({ where: { id }, include: { _count: { select: { grants: true, redemptions: true } } } });
      if (!code) throw new AppError(HttpStatus.NOT_FOUND, 'DISCOUNT_NOT_FOUND', 'No se encontró el código.');
      if (code._count.grants + code._count.redemptions > 0)
        throw new AppError(HttpStatus.CONFLICT, 'DISCOUNT_IN_USE', 'Este código ya fue canjeado: desactívalo en lugar de eliminarlo.');
      await tx.discountCode.delete({ where: { id } });
      const { _count, ...before } = code;
      await this.audit.record({ actorId, action: 'DISCOUNT_CODE_DELETED', entityType: 'DiscountCode', entityId: id, before: { ...before }, ip }, tx);
      return { id, deleted: true };
    });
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

  private async today() {
    const settings = await this.prisma.platformSettings.findUniqueOrThrow({ where: { id: 1 }, select: { timezone: true } });
    return formatLocalDate(localDateOf(new Date(), settings.timezone));
  }
}
