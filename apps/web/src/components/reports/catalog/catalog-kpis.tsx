import { KpiCard } from "@modaflow/ui/components/kpi-card";
import { formatNumber } from "@modaflow/ui/lib/format";
import { rate, rateText } from "@modaflow/ui/lib/analytics";
import type { CatalogReport } from "@/types/reports";

export function CatalogKpis({ report }: { report: CatalogReport }) {
  const { totals: t, changes: c } = report;
  return (
    <section aria-label="Indicadores del catálogo" className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
      <KpiCard label="Visitas" value={formatNumber(t.visits)} change={c.visits} tone="primary" />
      <KpiCard label="Visitantes únicos" value={formatNumber(t.visitors)} change={c.visitors} />
      <KpiCard label="Vistas de prendas" value={formatNumber(t.productViews)} change={c.productViews} />
      <KpiCard
        label="Agregados al carrito"
        value={formatNumber(t.addToCart)}
        change={c.addToCart}
        hint={`${rateText(rate(t.addToCart, t.productViews))} de las vistas`}
      />
      <KpiCard label="Clics a WhatsApp" value={formatNumber(t.whatsapp)} change={c.whatsapp} hint={`${rateText(rate(t.whatsapp, t.visitors))} de visitantes`} />
      <KpiCard label="Pedidos enviados" value={formatNumber(t.orders)} change={c.orders} hint={`${rateText(rate(t.orders, t.visitors))} de visitantes`} />
    </section>
  );
}
