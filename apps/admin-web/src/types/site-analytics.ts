import type { VisitPoint } from "@modaflow/ui/components/charts/visits-chart";

export interface SiteTotals {
  visits: number;
  visitors: number;
  signupVisitors: number;
}

export interface SiteAnalytics {
  period: { key: string; label: string; from: string; to: string };
  previousLabel: string;
  totals: SiteTotals;
  changes: Record<keyof SiteTotals, number | null>;
  points: VisitPoint[];
  pages: { path: string; visits: number; visitors: number }[];
  sources: { key: string; visitors: number }[];
  devices: { key: string; visitors: number }[];
}
