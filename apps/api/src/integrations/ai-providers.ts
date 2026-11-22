export type AiProvider = 'anthropic' | 'teamsoclo';

export interface ModelOption {
  value: string;
  label: string;
}

interface ProviderDef {
  label: string;
  baseUrl?: string;
  models: ModelOption[];
}

export const AI_PROVIDERS: Record<AiProvider, ProviderDef> = {
  anthropic: {
    label: 'Anthropic',
    models: [
      { value: 'claude-opus-5-5', label: 'Claude Opus 5.5 · máxima precisión (recomendado)' },
      { value: 'claude-sonnet-5-5', label: 'Claude Sonnet 5.5 · equilibrio entre precisión y costo' },
      { value: 'claude-haiku-5-5', label: 'Claude Haiku 5.5 · el más rápido y económico' },
      { value: 'claude-fable-5-2', label: 'Claude Fable 5.2' },
    ],
  },
  teamsoclo: {
    label: 'TeamSocLo',
    baseUrl: 'https://gpt.teamsoclo.site',
    models: [
      { value: 'claude-sonnet-4-6', label: 'Claude Sonnet 4.6' },
      { value: 'claude-opus-4-6', label: 'Claude Opus 4.6' },
      { value: 'claude-haiku-4-5', label: 'Claude Haiku 4.5' },
      { value: 'claude-opus-5-5', label: 'Claude Opus 5.5' },
    ],
  },
};

export const AI_PROVIDER_IDS = Object.keys(AI_PROVIDERS) as AiProvider[];
export const DEFAULT_AI_PROVIDER: AiProvider = 'anthropic';
export const DEFAULT_AI_MODEL = AI_PROVIDERS.anthropic.models[0]!.value;
export const AI_MODEL_IDS = [...new Set(AI_PROVIDER_IDS.flatMap((p) => AI_PROVIDERS[p].models.map((m) => m.value)))];

export const AI_PROVIDER_OPTIONS: ModelOption[] = AI_PROVIDER_IDS.map((p) => ({ value: p, label: AI_PROVIDERS[p].label }));
export const AI_MODELS_BY_PROVIDER = Object.fromEntries(AI_PROVIDER_IDS.map((p) => [p, AI_PROVIDERS[p].models])) as Record<AiProvider, ModelOption[]>;

export const isAiProvider = (value: unknown): value is AiProvider => typeof value === 'string' && value in AI_PROVIDERS;

export const offersModel = (provider: AiProvider, model: string | null | undefined): boolean =>
  !!model && AI_PROVIDERS[provider].models.some((m) => m.value === model);
