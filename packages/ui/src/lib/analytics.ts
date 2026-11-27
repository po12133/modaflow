export interface Share {
  key: string;
  label: string;
  value: number;
  percent: number;
}

/** Each group's share of the total, as a whole percent. */
export function shares(rows: { key: string; visitors: number }[], labels: Record<string, string>): Share[] {
  const total = rows.reduce((sum, r) => sum + r.visitors, 0);
  return rows.map((r) => ({
    key: r.key,
    label: labels[r.key] ?? r.key,
    value: r.visitors,
    percent: total > 0 ? Math.round((r.visitors / total) * 100) : 0,
  }));
}

/** Percent of `part` over `whole` with one decimal, or null when there is nothing to compare. */
export function rate(part: number, whole: number): number | null {
  return whole > 0 ? Math.round((part / whole) * 1000) / 10 : null;
}

export const rateText = (value: number | null) => (value === null ? "—" : `${value.toLocaleString("es-BO")} %`);
