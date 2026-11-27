import type { Metadata } from "next";
import { VisitsChart } from "@modaflow/ui/components/charts/visits-chart";
import { PeriodPicker } from "@modaflow/ui/components/period-picker";
import { ShareBars } from "@modaflow/ui/components/share-bars";
import { DEVICE_LABELS, TRAFFIC_SOURCE_LABELS } from "@modaflow/ui/config/analytics";
import { shares } from "@modaflow/ui/lib/analytics";
import { searchParam as one } from "@modaflow/ui/lib/search-params";
import { SiteKpis } from "@/components/site-analytics/site-kpis";
import { SitePagesTable } from "@/components/site-analytics/site-pages-table";
import { ADMIN_PERIODS } from "@/config/admin";
import { getSiteAnalytics } from "@/services/site-analytics";

export const metadata: Metadata = { title: "Analítica del sitio" };

export const instant = false;

export default async function SiteAnalyticsPage({ searchParams }: PageProps<"/analitica">) {
  const sp = await searchParams;
  const period = ADMIN_PERIODS.some(([k]) => k === one(sp.period)) ? one(sp.period) : "this_month";
  const custom = period === "custom" && one(sp.from) && one(sp.to) ? { from: one(sp.from), to: one(sp.to) } : {};
  const data = await getSiteAnalytics({ period: period === "custom" && !custom.from ? "this_month" : period, ...custom });
  return (
    <div className="grid gap-5">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight">Analítica del sitio</h1>
        <p className="text-sm font-semibold text-ink-2">
          Visitas a las páginas informativas de ModaFlow · {data.period.label} · {data.period.from} a {data.period.to}
        </p>
      </header>
      <PeriodPicker period={data.period.key} from={data.period.from} to={data.period.to} options={ADMIN_PERIODS} />
      <SiteKpis data={data} />
      <section aria-label="Visitas en el tiempo" className="rounded-2xl border bg-card p-4 shadow-sm">
        <VisitsChart points={data.points} label="Gráfico de visitas del sitio" />
      </section>
      <div className="grid gap-4 lg:grid-cols-3">
        <SitePagesTable pages={data.pages} />
        <ShareBars title="De dónde llegan" items={shares(data.sources, TRAFFIC_SOURCE_LABELS)} empty="Sin visitas en este periodo." />
        <ShareBars title="Desde qué dispositivo" items={shares(data.devices, DEVICE_LABELS)} empty="Sin visitas en este periodo." />
      </div>
      <p className="text-xs text-muted-foreground">
        Visitas anónimas a Inicio, Términos, Privacidad, Contáctanos y Crear cuenta; no incluye bots ni el uso del panel de las tiendas. Para medir una campaña,
        agrega <code>?utm_source=instagram</code> (o facebook, tiktok…) al enlace.
      </p>
    </div>
  );
}
