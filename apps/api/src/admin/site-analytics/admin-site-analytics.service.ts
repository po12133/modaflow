import { Injectable } from '@nestjs/common';
import { SIGNUP_PAGE } from '../../analytics/site-pages.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { bucketStart, buckets, percentChange } from '../../reports/report-buckets.js';
import type { ResolvedPeriod } from '../../reports/report-period.types.js';

const TZ = 'America/La_Paz';

export interface SiteTotals {
  visits: number;
  visitors: number;
  signupVisitors: number;
}

type Grouped = { key: string; visitors: number }[];

@Injectable()
export class AdminSiteAnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async report(p: ResolvedPeriod) {
    const [totals, previous, points, pages, sources, devices] = await Promise.all([
      this.totals(p.start, p.end),
      this.totals(p.previous.start, p.previous.comparedUntil),
      this.chart(p),
      this.pages(p),
      this.firstBy(p, 'source'),
      this.firstBy(p, 'device'),
    ]);
    const changes = Object.fromEntries((Object.keys(totals) as (keyof SiteTotals)[]).map((k) => [k, percentChange(totals[k], previous[k])]));
    return {
      period: { key: p.key, label: p.label, from: p.from, to: p.to },
      previousLabel: p.previous.label,
      totals,
      changes,
      points,
      pages,
      sources,
      devices,
    };
  }

  private async totals(start: Date, end: Date): Promise<SiteTotals> {
    const [row] = await this.prisma.$queryRaw<SiteTotals[]>`
      SELECT count(*)::int AS visits, count(DISTINCT visitor_id)::int AS visitors,
             count(DISTINCT visitor_id) FILTER (WHERE path = ${SIGNUP_PAGE})::int AS "signupVisitors"
      FROM site_visits WHERE created_at >= ${start} AND created_at < ${end}`;
    return row!;
  }

  private async chart(p: ResolvedPeriod) {
    const rows = await this.prisma.$queryRaw<{ key: string; visits: number; visitors: number }[]>`
      SELECT to_char(date_trunc(${p.granularity}::text, created_at AT TIME ZONE ${TZ}), 'YYYY-MM-DD"T"HH24') AS key,
             count(*)::int AS visits, count(DISTINCT visitor_id)::int AS visitors
      FROM site_visits WHERE created_at >= ${p.start} AND created_at < ${p.end} GROUP BY 1`;
    const byKey = new Map(rows.map((r) => [r.key, r]));
    const now = Date.now();
    return buckets(p.from, p.to, p.granularity).map((b) => {
      const future = bucketStart(b.key, TZ).getTime() > now;
      const row = byKey.get(b.key);
      return { key: b.key, label: b.label, visits: future ? null : (row?.visits ?? 0), visitors: future ? null : (row?.visitors ?? 0) };
    });
  }

  private pages(p: ResolvedPeriod) {
    return this.prisma.$queryRaw<{ path: string; visits: number; visitors: number }[]>`
      SELECT path, count(*)::int AS visits, count(DISTINCT visitor_id)::int AS visitors
      FROM site_visits WHERE created_at >= ${p.start} AND created_at < ${p.end}
      GROUP BY path ORDER BY visits DESC`;
  }

  /** Each visitor counts once: under its first source that is not direct (or direct), and under its first device. */
  private firstBy(p: ResolvedPeriod, column: 'source' | 'device'): Promise<Grouped> {
    return column === 'source'
      ? this.prisma.$queryRaw<Grouped>`
          SELECT source AS key, count(*)::int AS visitors FROM (
            SELECT DISTINCT ON (visitor_id) visitor_id, source FROM site_visits
            WHERE created_at >= ${p.start} AND created_at < ${p.end}
            ORDER BY visitor_id, (source = 'DIRECT'), created_at
          ) v GROUP BY 1 ORDER BY 2 DESC`
      : this.prisma.$queryRaw<Grouped>`
          SELECT device AS key, count(*)::int AS visitors FROM (
            SELECT DISTINCT ON (visitor_id) visitor_id, device FROM site_visits
            WHERE created_at >= ${p.start} AND created_at < ${p.end}
            ORDER BY visitor_id, created_at
          ) v GROUP BY 1 ORDER BY 2 DESC`;
  }
}
