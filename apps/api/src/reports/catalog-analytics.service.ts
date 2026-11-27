import { HttpStatus, Injectable } from '@nestjs/common';
import { AppError } from '../common/app-error.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { PeriodQueryDto } from './dto.js';
import { bucketStart, buckets, percentChange } from './report-buckets.js';
import { periodView, ReportContextService, type ReportContext } from './report-context.service.js';
import type { ResolvedPeriod } from './report-period.types.js';

export interface Totals {
  visits: number;
  visitors: number;
  productViews: number;
  addToCart: number;
  whatsapp: number;
  orders: number;
}

const TOP_PRODUCTS = 10;

@Injectable()
export class CatalogAnalyticsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly context: ReportContextService,
  ) {}

  async report(tenantId: string, q: PeriodQueryDto) {
    const { ctx, period: p } = await this.context.resolve(tenantId, q);
    if (!ctx.ent.features.catalogAnalytics) {
      throw new AppError(HttpStatus.FORBIDDEN, 'FEATURE_NOT_IN_PLAN', `La analítica del catálogo no está incluida en tu plan ${ctx.ent.plan.name}.`, {
        feature: 'catalogAnalytics',
      });
    }
    const [totals, previous, points, products, sources, devices] = await Promise.all([
      this.totals(tenantId, p.start, p.end),
      this.totals(tenantId, p.previous.start, p.previous.comparedUntil),
      this.chart(ctx, p),
      this.products(tenantId, p),
      this.groupedVisitors(tenantId, p, 'source'),
      this.groupedVisitors(tenantId, p, 'device'),
    ]);
    const changes = Object.fromEntries((Object.keys(totals) as (keyof Totals)[]).map((k) => [k, percentChange(totals[k], previous[k])]));
    return { store: ctx.storeName, period: periodView(p), totals, changes, previousLabel: p.previous.label, points, products, sources, devices };
  }

  private async totals(tenantId: string, start: Date, end: Date): Promise<Totals> {
    const [events, orders] = await Promise.all([
      this.prisma.$queryRaw<Omit<Totals, 'orders'>[]>`
        SELECT count(*) FILTER (WHERE type IN ('PAGE_VIEW', 'PRODUCT_VIEW'))::int AS visits,
               count(DISTINCT visitor_id)::int AS visitors,
               count(*) FILTER (WHERE type = 'PRODUCT_VIEW')::int AS "productViews",
               count(*) FILTER (WHERE type = 'ADD_TO_CART')::int AS "addToCart",
               count(*) FILTER (WHERE type = 'WHATSAPP_CLICK')::int AS whatsapp
        FROM catalog_events
        WHERE tenant_id = ${tenantId}::uuid AND created_at >= ${start} AND created_at < ${end}`,
      this.prisma.catalogOrderRequest.count({ where: { tenantId, createdAt: { gte: start, lt: end } } }),
    ]);
    return { ...events[0]!, orders };
  }

  private async chart(ctx: ReportContext, p: ResolvedPeriod) {
    const rows = await this.prisma.$queryRaw<{ key: string; visits: number; visitors: number }[]>`
      SELECT to_char(date_trunc(${p.granularity}::text, created_at AT TIME ZONE ${ctx.tz}), 'YYYY-MM-DD"T"HH24') AS key,
             count(*) FILTER (WHERE type IN ('PAGE_VIEW', 'PRODUCT_VIEW'))::int AS visits,
             count(DISTINCT visitor_id)::int AS visitors
      FROM catalog_events
      WHERE tenant_id = ${ctx.tenantId}::uuid AND created_at >= ${p.start} AND created_at < ${p.end}
      GROUP BY 1`;
    const byKey = new Map(rows.map((r) => [r.key, r]));
    const now = Date.now();
    return buckets(p.from, p.to, p.granularity).map((b) => {
      const future = bucketStart(b.key, ctx.tz).getTime() > now;
      const row = byKey.get(b.key);
      return { key: b.key, label: b.label, visits: future ? null : (row?.visits ?? 0), visitors: future ? null : (row?.visitors ?? 0) };
    });
  }

  private products(tenantId: string, p: ResolvedPeriod) {
    return this.prisma.$queryRaw<{ id: string; name: string; slug: string; views: number; addToCart: number; whatsapp: number }[]>`
      SELECT pr.id, pr.name, pr.slug,
             count(*) FILTER (WHERE e.type = 'PRODUCT_VIEW')::int AS views,
             count(*) FILTER (WHERE e.type = 'ADD_TO_CART')::int AS "addToCart",
             count(*) FILTER (WHERE e.type = 'WHATSAPP_CLICK')::int AS whatsapp
      FROM catalog_events e
      JOIN products pr ON pr.id = e.product_id AND pr.tenant_id = e.tenant_id
      WHERE e.tenant_id = ${tenantId}::uuid AND e.created_at >= ${p.start} AND e.created_at < ${p.end}
      GROUP BY pr.id, pr.name, pr.slug
      ORDER BY views DESC, "addToCart" DESC
      LIMIT ${TOP_PRODUCTS}`;
  }

  /** Each visitor counts once: under the first source that is not a direct visit (or direct), and under its first device. */
  private async groupedVisitors(tenantId: string, p: ResolvedPeriod, column: 'source' | 'device') {
    const rows =
      column === 'source'
        ? await this.prisma.$queryRaw<{ key: string; visitors: number }[]>`
            SELECT source AS key, count(*)::int AS visitors FROM (
              SELECT DISTINCT ON (visitor_id) visitor_id, source FROM catalog_events
              WHERE tenant_id = ${tenantId}::uuid AND created_at >= ${p.start} AND created_at < ${p.end}
              ORDER BY visitor_id, (source = 'DIRECT'), created_at
            ) v GROUP BY 1 ORDER BY 2 DESC`
        : await this.prisma.$queryRaw<{ key: string; visitors: number }[]>`
            SELECT device AS key, count(*)::int AS visitors FROM (
              SELECT DISTINCT ON (visitor_id) visitor_id, device FROM catalog_events
              WHERE tenant_id = ${tenantId}::uuid AND created_at >= ${p.start} AND created_at < ${p.end}
              ORDER BY visitor_id, created_at
            ) v GROUP BY 1 ORDER BY 2 DESC`;
    return rows;
  }
}
