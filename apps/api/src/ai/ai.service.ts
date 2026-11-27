import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CategoriesService } from '../catalog/categories.service.js';
import { EnvironmentVariables } from '../config/env.validation.js';
import { Prisma } from '../generated/prisma/client.js';
import { ImagesService } from '../images/images.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { StorageService } from '../storage/storage.service.js';
import { EntitlementsService } from '../subscriptions/entitlements.service.js';
import { AiCreditLedgerService } from './ai-credit-ledger.service.js';
import { aiNotConfigured, analysisInProgress, failureCode, imageMissing, recognitionFailure } from './ai-errors.js';
import { GarmentRecognizer, RecognitionError } from './garment-recognizer.js';
import { type SuggestionView, toSuggestionView } from './suggestion.js';

export const MAX_IMAGES_PER_ANALYSIS = 3;

export interface AnalysisView {
  id: string;
  status: 'PENDING' | 'SUCCEEDED' | 'FAILED';
  suggestion: SuggestionView | null;
  creditsCharged: number;
  usage: { limit: number; used: number; remaining: number };
  createdAt: Date;
}

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private readonly staleAfterMs: number;

  constructor(
    private readonly prisma: PrismaService,
    private readonly entitlements: EntitlementsService,
    private readonly recognizer: GarmentRecognizer,
    private readonly images: ImagesService,
    private readonly storage: StorageService,
    private readonly categories: CategoriesService,
    private readonly ledger: AiCreditLedgerService,
    config: ConfigService<EnvironmentVariables, true>,
  ) {
    this.staleAfterMs = (config.get('AI_TIMEOUT_MS', { infer: true }) ?? 60_000) * 2 + 30_000;
  }

  async analyzeGarment(tenantId: string, userId: string, imageIds: string[], idempotencyKey: string): Promise<AnalysisView> {
    if (!this.recognizer.configured) throw aiNotConfigured();
    this.storage.assertConfigured();
    const ids = [...new Set(imageIds)];
    const images = await this.prisma.productImage.findMany({
      where: { id: { in: ids }, tenantId },
      select: { id: true, storageKey: true },
    });
    if (images.length !== ids.length) throw imageMissing();
    const ordered = ids.map((id) => images.find((img) => img.id === id)!);

    const existing = await this.prisma.aiAnalysis.findUnique({
      where: { tenantId_idempotencyKey: { tenantId, idempotencyKey } },
    });
    if (existing?.status === 'SUCCEEDED') return this.view(tenantId, existing);
    if (existing?.status === 'PENDING' && Date.now() - existing.createdAt.getTime() < this.staleAfterMs) throw analysisInProgress();

    await this.ledger.releaseStale(tenantId, this.staleAfterMs);
    const credit = await this.entitlements.reserveAiCredit(tenantId);

    let analysisId: string;
    try {
      const data = {
        userId,
        status: 'PENDING' as const,
        imageIds: ids,
        model: this.recognizer.model,
        provider: this.recognizer.provider,
        creditsCharged: 1,
        usagePeriodStart: credit.periodStart,
        errorCode: null,
        result: Prisma.DbNull,
        createdAt: new Date(),
        completedAt: null,
      };
      const row = existing
        ? await this.prisma.aiAnalysis.update({ where: { id: existing.id }, data })
        : await this.prisma.aiAnalysis.create({ data: { ...data, tenantId, idempotencyKey } });
      analysisId = row.id;
      await this.prisma.productImage.updateMany({ where: { tenantId, id: { in: ids } }, data: { aiScanned: true } });
    } catch (error) {
      await this.entitlements.refundAiCredit(tenantId, credit.periodStart);
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') throw analysisInProgress();
      throw error;
    }

    const started = Date.now();
    try {
      const [buffers, storeCategories] = await Promise.all([
        Promise.all(ordered.map((img) => this.images.readMain(img.storageKey))),
        this.categories.list(tenantId),
      ]);
      const result = await this.recognizer.recognize(
        buffers.map((data) => ({ data, mediaType: 'image/webp' as const })),
        storeCategories.map((c) => c.name),
      );
      const suggestion = toSuggestionView(result.suggestion, storeCategories);
      const saved = await this.prisma.aiAnalysis.update({
        where: { id: analysisId },
        data: {
          status: 'SUCCEEDED',
          model: result.model,
          inputTokens: result.inputTokens,
          outputTokens: result.outputTokens,
          cacheReadTokens: result.cacheReadTokens ?? 0,
          cacheWriteTokens: result.cacheWriteTokens ?? 0,
          result: suggestion as unknown as Prisma.InputJsonValue,
          completedAt: new Date(),
        },
      });
      this.logger.log(
        `AI analysis ${analysisId} succeeded in ${Date.now() - started} ms (tokens in ${result.inputTokens} / out ${result.outputTokens})`,
      );
      return this.view(tenantId, saved);
    } catch (error) {
      const code = failureCode(error);
      await this.ledger.failAndRefund(tenantId, analysisId, code);
      this.logger.warn(`AI analysis ${analysisId} failed (${code}${error instanceof RecognitionError ? `: ${error.message}` : ''}); credit refunded`);
      throw recognitionFailure(error);
    }
  }

  async usage(tenantId: string) {
    const ent = await this.entitlements.getForTenant(tenantId);
    const ai = ent.limits.aiAnalyses;
    const recent = await this.prisma.aiAnalysis.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: { id: true, status: true, creditsCharged: true, createdAt: true, errorCode: true },
    });
    return {
      available: this.recognizer.configured && this.storage.isConfigured,
      aiConfigured: this.recognizer.configured,
      storageConfigured: this.storage.isConfigured,
      isOperational: ent.isOperational,
      limit: ai.limit,
      used: ai.used,
      remaining: Math.max(0, ai.limit - ai.used),
      period: ai.period,
      periodStart: ai.periodStart,
      periodEnd: ai.periodEnd,
      recent,
    };
  }

  private async view(
    tenantId: string,
    row: { id: string; status: 'PENDING' | 'SUCCEEDED' | 'FAILED'; result: Prisma.JsonValue | null; creditsCharged: number; createdAt: Date },
  ): Promise<AnalysisView> {
    const ent = await this.entitlements.getForTenant(tenantId);
    const ai = ent.limits.aiAnalyses;
    return {
      id: row.id,
      status: row.status,
      suggestion: row.status === 'SUCCEEDED' ? (row.result as unknown as SuggestionView) : null,
      creditsCharged: row.creditsCharged,
      usage: { limit: ai.limit, used: ai.used, remaining: Math.max(0, ai.limit - ai.used) },
      createdAt: row.createdAt,
    };
  }
}
