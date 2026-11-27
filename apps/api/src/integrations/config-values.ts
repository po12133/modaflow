export const pick = <T>(panel: T | null | undefined, env: T | undefined): T | undefined =>
  panel !== null && panel !== undefined && panel !== '' ? panel : env || undefined;

export type SecretReader = (blob: string | null | undefined, fallback: string | undefined) => string | undefined;
