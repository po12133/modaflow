import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class AiCreditLedgerService {
  constructor(private readonly prisma: PrismaService) {}

  async failAndRefund(tenantId: string, analysisId: string, errorCode: string) {
    await this.prisma.$transaction(async (tx) => {
      const marked = await tx.aiAnalysis.updateMany({
        where: { id: analysisId, tenantId, status: 'PENDING', creditsCharged: 1 },
        data: { status: 'FAILED', creditsCharged: 0, errorCode, completedAt: new Date() },
      });
      if (marked.count === 0) return;
      const analysis = await tx.aiAnalysis.findUniqueOrThrow({ where: { id: analysisId }, select: { usagePeriodStart: true } });
      await tx.subscriptionUsage.updateMany({
        where: { tenantId, metric: 'AI_ANALYSES', periodStart: analysis.usagePeriodStart, used: { gt: 0 } },
        data: { used: { decrement: 1 } },
      });
    });
  }

  async releaseStale(tenantId: string, staleAfterMs: number) {
    const stale = await this.prisma.aiAnalysis.findMany({
      where: { tenantId, status: 'PENDING', createdAt: { lt: new Date(Date.now() - staleAfterMs) } },
      select: { id: true },
      take: 20,
    });
    for (const a of stale) await this.failAndRefund(tenantId, a.id, 'STALE_PENDING');
  }
}
