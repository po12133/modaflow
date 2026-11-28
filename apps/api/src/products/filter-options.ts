import { normalizeKey } from '../common/text.js';

const OPTION_LIMIT = 200;
const LETTER_SIZES = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];

export interface FilterOptionRow {
  color: string | null;
  brand: string | null;
  variants: { size: string | null; color: string | null }[];
}

export interface FilterOptions {
  colors: string[];
  sizes: string[];
  brands: string[];
}

/** Distinct values ignoring case and accents; keeps the first spelling seen. */
export function distinctValues(values: readonly (string | null)[]): string[] {
  const seen = new Map<string, string>();
  for (const raw of values) {
    const value = raw?.trim();
    if (value && !seen.has(normalizeKey(value))) seen.set(normalizeKey(value), value);
  }
  return [...seen.values()].slice(0, OPTION_LIMIT);
}

function sizeRank(size: string): [number, number, string] {
  const letter = LETTER_SIZES.indexOf(size.toUpperCase());
  if (letter >= 0) return [0, letter, size];
  const n = Number(size.replace(',', '.'));
  return Number.isFinite(n) ? [1, n, size] : [2, 0, size];
}

export function sortSizes(sizes: string[]): string[] {
  return [...sizes].sort((a, b) => {
    const [ga, na, sa] = sizeRank(a);
    const [gb, nb, sb] = sizeRank(b);
    return ga - gb || na - nb || sa.localeCompare(sb, 'es');
  });
}

const alphabetical = (values: string[]) => [...values].sort((a, b) => a.localeCompare(b, 'es'));

export function filterOptions(rows: readonly FilterOptionRow[]): FilterOptions {
  return {
    colors: alphabetical(distinctValues(rows.flatMap((r) => [r.color, ...r.variants.map((v) => v.color)]))),
    sizes: sortSizes(distinctValues(rows.flatMap((r) => r.variants.map((v) => v.size)))),
    brands: alphabetical(distinctValues(rows.map((r) => r.brand))),
  };
}
