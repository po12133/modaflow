export type QueryParams = Record<string, string | undefined>;
export type RawSearchParams = Record<string, string | string[] | undefined>;

const UUID = /^[0-9a-f-]{36}$/i;

export const isUuid = (value: string | undefined): value is string => typeof value === "string" && UUID.test(value);

export function pickParams(raw: RawSearchParams, keys: readonly string[], maxLength = 80): QueryParams {
  const out: QueryParams = {};
  for (const key of keys) {
    const value = raw[key];
    out[key] = typeof value === "string" && value.trim() ? value.trim().slice(0, maxLength) : undefined;
  }
  return out;
}

export function toQuery(params: QueryParams, extra: Record<string, string> = {}): string {
  const qs = new URLSearchParams(Object.entries(params).filter((e): e is [string, string] => Boolean(e[1])));
  for (const [key, value] of Object.entries(extra)) qs.set(key, value);
  return qs.toString();
}

export function hrefWith(basePath: string, params: QueryParams): string {
  const qs = toQuery(params);
  return qs ? `${basePath}?${qs}` : basePath;
}
