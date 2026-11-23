/** Reference list prices of the Claude API in USD per million tokens (input / output). */
export const AI_PRICES_USD_PER_MTOK: Record<string, { input: number; output: number }> = {
  'claude-opus-5-5': { input: 4, output: 20 },
  'claude-sonnet-5-5': { input: 2, output: 10 },
  'claude-sonnet-5': { input: 2, output: 10 },
  'claude-haiku-5-5': { input: 0.1, output: 0.5 },
  'claude-fable-5-2': { input: 8, output: 40 },
  'claude-fable-5-1': { input: 10, output: 50 },
  'claude-opus-4-6': { input: 5, output: 25 },
  'claude-sonnet-4-6': { input: 3, output: 15 },
  'claude-haiku-4-5': { input: 1, output: 5 },
};

const CACHE_WRITE_FACTOR = 1.25;
const CACHE_READ_FACTOR = 0.1;

export function aiCostUsd(model: string | null, inputTokens: number, outputTokens: number, cacheReadTokens = 0, cacheWriteTokens = 0): number | null {
  const price = model ? AI_PRICES_USD_PER_MTOK[model] : undefined;
  if (!price) return inputTokens + outputTokens + cacheReadTokens + cacheWriteTokens === 0 ? 0 : null;
  const input = inputTokens + cacheWriteTokens * CACHE_WRITE_FACTOR + cacheReadTokens * CACHE_READ_FACTOR;
  return (input * price.input + outputTokens * price.output) / 1_000_000;
}

export const roundUsd = (value: number) => Math.round(value * 10_000) / 10_000;
