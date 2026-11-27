import Anthropic from '@anthropic-ai/sdk';
import type { AiConfig } from '../integrations/integration-config.js';

export const usesOfficialApi = (cfg: AiConfig): boolean => !cfg.baseUrl;

export const clientCacheKey = (cfg: AiConfig): string => `${cfg.baseUrl ?? ''}|${cfg.apiKey}`;

export function createAnthropicClient(cfg: AiConfig, options: { timeout: number; maxRetries: number }): Anthropic {
  if (usesOfficialApi(cfg)) return new Anthropic({ apiKey: cfg.apiKey, ...options });
  return new Anthropic({
    apiKey: cfg.apiKey,
    baseURL: cfg.baseUrl,
    defaultHeaders: { 'x-api-key': cfg.apiKey, Authorization: `Bearer ${cfg.apiKey}` },
    ...options,
  });
}
