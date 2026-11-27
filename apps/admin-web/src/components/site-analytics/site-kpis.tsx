import { KpiCard } from "@modaflow/ui/components/kpi-card";
import { rate, rateText } from "@modaflow/ui/lib/analytics";
import { formatNumber } from "@modaflow/ui/lib/format";
import type { SiteAnalytics } from "@/types/site-analytics";

export function SiteKpis({ data }: { data: SiteAnalytics }) {
  const { totals: t, changes: c } = data;
  return (
    <section aria-label="Indicadores del sitio" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <KpiCard label="Visitas" value={formatNumber(t.visits)} change={c.visits} tone="primary" />
      <KpiCard label="Visitantes únicos" value={formatNumber(t.visitors)} change={c.visitors} />
      <KpiCard label="Llegaron a Crear cuenta" value={formatNumber(t.signupVisitors)} change={c.signupVisitors} />
      <KpiCard label="Conversión a registro" value={rateText(rate(t.signupVisitors, t.visitors))} hint="Visitantes que abrieron Crear cuenta" />
    </section>
  );
}
