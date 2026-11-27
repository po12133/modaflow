import { Injectable } from '@nestjs/common';
import { addDays, DEFAULT_TIMEZONE, formatLocalDate, localDateOf, parseLocalDate, startOfDay } from '../../common/zoned-time.js';
import { IntegrationConfigService } from '../../integrations/integration-config.service.js';
import { fetchGatewayQuota } from '../../integrations/teamsoclo-quota.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { type CreditLoad, type GatewayUsage, activePackage, creditStatus } from './ai-credit-math.js';
import { sumAiUsage } from './consumption-math.js';

const iso = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : null);
const GATEWAY_CACHE_MS = 60_000;

@Injectable()
export class AiCreditsService {
  private gatewayCache: { at: number; key: string; value: GatewayUsage | null } | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly integrations: IntegrationConfigService,
  ) {}

  private async consumed(provider: string, from: string, to: string | null) {
    const start = startOfDay(parseLocalDate(from)!, DEFAULT_TIMEZONE);
    const end = to ? startOfDay(addDays(parseLocalDate(to)!, 1), DEFAULT_TIMEZONE) : undefined;
    const rows = await this.prisma.aiAnalysis.groupBy({
      by: ['model'],
      where: { provider, createdAt: { gte: start, ...(end && { lt: end }) } },
      _count: true,
      _sum: { inputTokens: true, outputTokens: true, cacheReadTokens: true, cacheWriteTokens: true },
    });
    return sumAiUsage(
      rows.map((r) => ({
        model: r.model,
        succeeded: r._count,
        failed: 0,
        input: r._sum.inputTokens ?? 0,
        output: r._sum.outputTokens ?? 0,
        cacheRead: r._sum.cacheReadTokens ?? 0,
        cacheWrite: r._sum.cacheWriteTokens ?? 0,
      })),
    );
  }

  private async gateway(): Promise<GatewayUsage | null> {
    const ai = this.integrations.snapshot().ai;
    if (!ai || ai.provider !== 'teamsoclo' || !ai.baseUrl) return null;
    const key = `${ai.baseUrl}|${ai.apiKey.slice(-6)}`;
    if (this.gatewayCache && this.gatewayCache.key === key && Date.now() - this.gatewayCache.at < GATEWAY_CACHE_MS) return this.gatewayCache.value;
    const quota = await fetchGatewayQuota(ai.baseUrl, ai.apiKey);
    const value = quota && {
      usedFraction: quota.used / quota.granted,
      expiresOn: quota.expiresAt ? formatLocalDate(localDateOf(quota.expiresAt, DEFAULT_TIMEZONE)) : null,
    };
    this.gatewayCache = { at: Date.now(), key, value };
    return value;
  }

  async status() {
    const today = formatLocalDate(localDateOf(new Date(), DEFAULT_TIMEZONE));
    const rows = await this.prisma.platformExpense.findMany({
      where: { status: 'PAID', aiProvider: { in: ['anthropic', 'teamsoclo'] } },
      select: { aiProvider: true, serviceFrom: true, serviceTo: true, creditUsd: true, amountBob: true },
    });
    const loads = (provider: string): CreditLoad[] =>
      rows
        .filter((r) => r.aiProvider === provider && r.serviceFrom && r.creditUsd)
        .map((r) => ({ serviceFrom: iso(r.serviceFrom)!, serviceTo: iso(r.serviceTo), creditUsd: Number(r.creditUsd), paidBob: Number(r.amountBob ?? 0) }));
    const claude = loads('anthropic');
    const packages = loads('teamsoclo');
    const pkg = activePackage(packages, today);
    const [claudeUse, pkgUse, gateway] = await Promise.all([
      claude.length ? this.consumed('anthropic', claude.map((l) => l.serviceFrom).sort()[0]!, null) : null,
      pkg ? this.consumed('teamsoclo', pkg.serviceFrom, pkg.serviceTo) : null,
      pkg ? this.gateway() : null,
    ]);
    const live = packages.filter((p) => p.serviceFrom <= today && (!p.serviceTo || p.serviceTo >= today));
    const pkgLoads = gateway && live.length ? live : pkg ? [pkg] : [];
    return {
      today,
      currentProvider: this.integrations.snapshot().ai?.provider ?? null,
      anthropic: claudeUse && creditStatus('anthropic', claude, claudeUse.costUsd, today, claudeUse.unpricedModels),
      teamsoclo: pkg && pkgUse && creditStatus('teamsoclo', pkgLoads, pkgUse.costUsd, today, pkgUse.unpricedModels, gateway),
    };
  }
}
