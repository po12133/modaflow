import { planHighlights } from './plan-highlights.js';
import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/decorators.js';
import type { BillingPeriod, CatalogAccess, UsagePeriod } from '../generated/prisma/enums.js';
import { bestQuote } from '../billing/discount-rules.js';
import { DEFAULT_TIMEZONE, formatLocalDate, localDateOf } from '../common/zoned-time.js';
import { PrismaService } from '../prisma/prisma.service.js';

export class PlanLimitsDto {
  @ApiProperty() products!: number;
  @ApiProperty() aiAnalyses!: number;
  @ApiProperty({ enum: ['TOTAL', 'MONTHLY', 'DAILY'] }) aiAnalysesPeriod!: UsagePeriod;
  @ApiProperty() users!: number;
  @ApiProperty() branches!: number;
}

export class PlanFeaturesDto {
  @ApiProperty() inventoryAndSales!: boolean;
  @ApiProperty() advancedReports!: boolean;
  @ApiProperty({ enum: ['NONE', 'TEMPORARY', 'FULL'] }) onlineCatalog!: CatalogAccess;
  @ApiProperty() catalogAnalytics!: boolean;
}

export class PlanPromoDto {
  @ApiProperty({ description: 'Precio con el descuento programado, en centavos' }) priceCents!: number;
  @ApiProperty({ example: 'Promo de verano' }) label!: string;
  @ApiProperty({ example: '2026-12-31', description: 'Último día del descuento' }) endsOn!: string;
}

export class PlanDto {
  @ApiProperty() id!: string;
  @ApiProperty({ example: 'pro' }) code!: string;
  @ApiProperty() name!: string;
  @ApiProperty() tagline!: string;
  @ApiProperty({ description: 'Precio en centavos de boliviano (6900 = Bs 69)' }) priceCents!: number;
  @ApiProperty({ example: 'BOB' }) currency!: string;
  @ApiProperty({ enum: ['TRIAL', 'MONTHLY'] }) billingPeriod!: BillingPeriod;
  @ApiProperty({ nullable: true, type: Number }) durationDays!: number | null;
  @ApiProperty() isTrial!: boolean;
  @ApiProperty() isRecommended!: boolean;
  @ApiProperty({ type: PlanLimitsDto }) limits!: PlanLimitsDto;
  @ApiProperty({ type: PlanFeaturesDto }) features!: PlanFeaturesDto;
  @ApiProperty({ type: [String] }) highlights!: string[];
  @ApiProperty({ type: PlanPromoDto, nullable: true, description: 'Descuento programado vigente de la versión actual' }) promo!: PlanPromoDto | null;
}

@ApiTags('plans')
@Controller('plans')
export class PlansController {
  constructor(private readonly prisma: PrismaService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Planes disponibles, con límites y funciones (desde la base de datos)' })
  @ApiOkResponse({ type: [PlanDto] })
  async list(): Promise<PlanDto[]> {
    const day = new Date(`${formatLocalDate(localDateOf(new Date(), DEFAULT_TIMEZONE))}T00:00:00Z`);
    const [plans, discounts] = await Promise.all([
      this.prisma.plan.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
      this.prisma.planDiscount.findMany({
        where: { canceledAt: null, startsOn: { lte: day }, endsOn: { gte: day }, planVersion: { supersededAt: null, plan: { isActive: true } } },
        select: { kind: true, value: true, label: true, endsOn: true, planVersion: { select: { planId: true } } },
      }),
    ]);
    const promo = (planId: string, priceCents: number): PlanPromoDto | null => {
      const own = discounts.filter((d) => d.planVersion.planId === planId);
      const q = bestQuote(
        priceCents,
        own.map((d, i) => ({ source: 'SCHEDULED' as const, kind: d.kind, value: d.value, label: d.label, planDiscountId: String(i) })),
      );
      const d = q.discount ? own[Number(q.discount.planDiscountId)] : undefined;
      return d ? { priceCents: q.amountCents, label: d.label, endsOn: d.endsOn.toISOString().slice(0, 10) } : null;
    };
    return plans.map((p) => ({
      id: p.id,
      code: p.code,
      name: p.name,
      tagline: p.tagline,
      priceCents: p.priceCents,
      currency: p.currency,
      billingPeriod: p.billingPeriod,
      durationDays: p.durationDays,
      isTrial: p.isTrial,
      isRecommended: p.isRecommended,
      limits: {
        products: p.maxProducts,
        aiAnalyses: p.aiAnalysesLimit,
        aiAnalysesPeriod: p.aiAnalysesPeriod,
        users: p.maxUsers,
        branches: p.maxBranches,
      },
      features: {
        inventoryAndSales: p.inventoryAndSales,
        advancedReports: p.advancedReports,
        onlineCatalog: p.onlineCatalog,
        catalogAnalytics: p.catalogAnalytics,
      },
      highlights: planHighlights(p),
      promo: p.isTrial ? null : promo(p.id, p.priceCents),
    }));
  }
}
