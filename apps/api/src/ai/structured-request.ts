import type Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import type { z } from 'zod';
import type { AiConfig } from '../integrations/integration-config.js';
import { usesOfficialApi } from './anthropic-client.js';
import { extractJsonObject, jsonInstruction } from './json-output.js';

/** Models that accept the server-side refusal fallback (`fallbacks: "default"`). */
const SERVER_FALLBACK_MODELS = new Set(['claude-opus-5-5', 'claude-opus-5', 'claude-sonnet-5-5', 'claude-fable-5-2', 'claude-fable-5-1']);
const COMPATIBLE_ATTEMPTS = 2;

export interface StructuredRequest<S extends z.ZodType> {
  model: string;
  maxTokens: number;
  system: string;
  content: Anthropic.Beta.BetaContentBlockParam[];
  schema: S;
}

export interface StructuredResult<T> {
  parsed: T | null;
  model: string;
  stopReason: string | null;
  refusalCategory: string | null;
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens: number;
  cacheWriteTokens: number;
}

export function requestStructured<S extends z.ZodType>(client: Anthropic, cfg: AiConfig, req: StructuredRequest<S>): Promise<StructuredResult<z.infer<S>>> {
  return usesOfficialApi(cfg) ? requestOfficial(client, req) : requestCompatible(client, req);
}

async function requestOfficial<S extends z.ZodType>(client: Anthropic, req: StructuredRequest<S>): Promise<StructuredResult<z.infer<S>>> {
  const res = await client.beta.messages.parse({
    model: req.model,
    max_tokens: req.maxTokens,
    system: req.system,
    messages: [{ role: 'user', content: req.content }],
    output_config: { effort: 'low', format: betaZodOutputFormat(req.schema) },
    ...(SERVER_FALLBACK_MODELS.has(req.model) ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const } : {}),
  });
  return {
    parsed: (res.parsed_output ?? null) as z.infer<S> | null,
    model: res.model,
    stopReason: res.stop_reason,
    refusalCategory: res.stop_details?.category ?? null,
    inputTokens: res.usage.input_tokens,
    outputTokens: res.usage.output_tokens,
    cacheReadTokens: res.usage.cache_read_input_tokens ?? 0,
    cacheWriteTokens: res.usage.cache_creation_input_tokens ?? 0,
  };
}

async function requestCompatible<S extends z.ZodType>(client: Anthropic, req: StructuredRequest<S>): Promise<StructuredResult<z.infer<S>>> {
  const system = `${req.system}\n\n${jsonInstruction(req.schema)}`;
  let result: StructuredResult<z.infer<S>> | null = null;
  let inputTokens = 0;
  let outputTokens = 0;
  let cacheReadTokens = 0;
  let cacheWriteTokens = 0;
  for (let attempt = 0; attempt < COMPATIBLE_ATTEMPTS; attempt++) {
    const res = await client.beta.messages.create({ model: req.model, max_tokens: req.maxTokens, system, messages: [{ role: 'user', content: req.content }] });
    inputTokens += res.usage.input_tokens;
    outputTokens += res.usage.output_tokens;
    cacheReadTokens += res.usage.cache_read_input_tokens ?? 0;
    cacheWriteTokens += res.usage.cache_creation_input_tokens ?? 0;
    const text = res.content.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join('');
    const parsed = req.schema.safeParse(extractJsonObject(text));
    result = {
      parsed: parsed.success ? parsed.data : null,
      model: res.model,
      stopReason: res.stop_reason,
      refusalCategory: null,
      inputTokens,
      outputTokens,
      cacheReadTokens,
      cacheWriteTokens,
    };
    if (parsed.success || res.stop_reason === 'refusal' || res.stop_reason === 'max_tokens') break;
  }
  return result!;
}
