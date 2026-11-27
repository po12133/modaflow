import Anthropic from '@anthropic-ai/sdk';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EnvironmentVariables } from '../config/env.validation.js';
import { type AiConfig, DEFAULT_AI_MODEL as DEFAULT_MODEL } from '../integrations/integration-config.js';
import { IntegrationConfigService } from '../integrations/integration-config.service.js';
import { clientCacheKey, createAnthropicClient } from './anthropic-client.js';
import { GARMENT_SYSTEM_PROMPT, GARMENT_USER_PROMPT, GarmentSchema } from './garment-prompt.js';
import { renderUserPrompt } from './prompt-template.js';
import { requestStructured } from './structured-request.js';
import { GarmentRecognizer, RecognitionError, type RecognitionImage, type RecognitionResult } from './garment-recognizer.js';

@Injectable()
export class ClaudeGarmentRecognizer extends GarmentRecognizer {
  private readonly logger = new Logger(ClaudeGarmentRecognizer.name);
  private readonly timeoutMs: number;
  private cached: { key: string; client: Anthropic } | null = null;

  constructor(
    private readonly integrations: IntegrationConfigService,
    config: ConfigService<EnvironmentVariables, true>,
  ) {
    super();
    this.timeoutMs = config.get('AI_TIMEOUT_MS', { infer: true }) ?? 60_000;
  }

  get configured(): boolean {
    return this.integrations.snapshot().ai !== null;
  }

  get model(): string {
    return this.integrations.snapshot().ai?.model ?? DEFAULT_MODEL;
  }

  override get provider(): string | null {
    return this.integrations.snapshot().ai?.provider ?? null;
  }

  private clientFor(ai: AiConfig): Anthropic {
    const key = clientCacheKey(ai);
    if (this.cached?.key !== key) this.cached = { key, client: createAnthropicClient(ai, { timeout: this.timeoutMs, maxRetries: 1 }) };
    return this.cached.client;
  }

  async recognize(images: RecognitionImage[], storeCategories: string[]): Promise<RecognitionResult> {
    const ai = this.integrations.snapshot().ai;
    if (!ai) throw new RecognitionError('AI_UNAVAILABLE', 'AI is not configured', false);
    const client = this.clientFor(ai);
    const model = ai.model;

    const content: Anthropic.Beta.BetaContentBlockParam[] = [
      ...images.map((img): Anthropic.Beta.BetaContentBlockParam => ({
        type: 'image',
        source: { type: 'base64', media_type: img.mediaType, data: img.data.toString('base64') },
      })),
      { type: 'text', text: renderUserPrompt(ai.userPrompt ?? GARMENT_USER_PROMPT, storeCategories, images.length) },
    ];

    let response;
    try {
      response = await requestStructured(client, ai, {
        model,
        maxTokens: 4096,
        system: ai.systemPrompt ?? GARMENT_SYSTEM_PROMPT,
        content,
        schema: GarmentSchema,
      });
    } catch (error) {
      throw this.mapError(error);
    }

    if (response.stopReason === 'refusal') {
      this.logger.warn(`Garment analysis refused (category: ${response.refusalCategory ?? 'n/a'})`);
      throw new RecognitionError('AI_INVALID_RESPONSE', 'refusal', false);
    }
    const parsed = response.parsed;
    if (response.stopReason === 'max_tokens' || !parsed) {
      this.logger.warn(`Garment analysis returned unparseable output (${ai.provider}, ${model}, ${response.stopReason})`);
      throw new RecognitionError('AI_INVALID_RESPONSE', `unparseable output (${response.stopReason})`, true);
    }

    return {
      model: response.model,
      inputTokens: response.inputTokens,
      outputTokens: response.outputTokens,
      cacheReadTokens: response.cacheReadTokens,
      cacheWriteTokens: response.cacheWriteTokens,
      suggestion: {
        isGarment: parsed.es_prenda,
        name: parsed.nombre,
        description: parsed.descripcion,
        garmentType: parsed.tipo,
        category: parsed.categoria,
        mainColor: parsed.color_principal,
        secondaryColors: parsed.colores_secundarios,
        size: parsed.talla,
        style: parsed.estilo,
        features: parsed.caracteristicas,
        tags: parsed.etiquetas,
        message: parsed.mensaje,
      },
    };
  }

  private mapError(error: unknown): RecognitionError {
    if (error instanceof Anthropic.RateLimitError) {
      return new RecognitionError('AI_UNAVAILABLE', 'rate limited', true);
    }
    if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) {
      this.logger.error('Claude API rejected the credentials (check the Claude API key in the admin panel or ANTHROPIC_API_KEY).');
      return new RecognitionError('AI_UNAVAILABLE', 'auth', false);
    }
    if (error instanceof Anthropic.BadRequestError || error instanceof Anthropic.NotFoundError) {
      this.logger.error(`Claude API rejected the request (${error.status}): check the Claude model "${this.model}".`);
      return new RecognitionError('AI_UNAVAILABLE', 'bad request', false);
    }
    if (error instanceof Anthropic.APIConnectionError) {
      return new RecognitionError('AI_UNAVAILABLE', 'connection/timeout', true);
    }
    if (error instanceof Anthropic.APIError) {
      return new RecognitionError('AI_UNAVAILABLE', `api error ${error.status}`, true);
    }
    return new RecognitionError('AI_UNAVAILABLE', (error as Error)?.name ?? 'unknown', true);
  }
}
