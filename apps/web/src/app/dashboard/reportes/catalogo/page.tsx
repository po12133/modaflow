import type { Metadata } from "next";
import { CatalogKpis } from "@/components/reports/catalog/catalog-kpis";
import { CatalogProducts } from "@/components/reports/catalog/catalog-products";
import { VisitsChart } from "@modaflow/ui/components/charts/visits-chart";
import { ShareBars } from "@modaflow/ui/components/share-bars";
import { LockedPanel } from "@/components/reports/ui/locked-panel";
import { NoReportAccess } from "@/components/reports/ui/no-report-access";
import { ReportShell } from "@/components/reports/ui/report-shell";
import { CATALOG_ANALYTICS_FEATURES, CATALOG_ANALYTICS_PLAN, DEVICE_LABELS, TRAFFIC_SOURCE_LABELS } from "@/config/reports";
import { shares } from "@modaflow/ui/lib/analytics";
import { getDashboardContext } from "@/lib/dal";
import { periodParams } from "@/lib/reports";
import { getCatalogReport, getReportSummary } from "@/services/reports";

export const metadata: Metadata = { title: "Analítica del catálogo" };

export const instant = false;

export default async function CatalogReportPage({ searchParams }: PageProps<"/dashboard/reportes/catalogo">) {
  const [{ me, subscription }, sp] = await Promise.all([getDashboardContext(), searchParams]);
  if (me.membership.role === "SELLER") return <NoReportAccess />;
  const pq = periodParams(sp);
  const advanced = subscription.features.advancedReports;

  if (!subscription.features.catalogAnalytics) {
    const summary = await getReportSummary(pq);
    return (
      <ReportShell title="Analítica del catálogo" store={summary.store} period={summary.period} periodQuery={pq} tab="/catalogo" advanced={advanced}>
        <LockedPanel
          title="Analítica del catálogo"
          plan={CATALOG_ANALYTICS_PLAN}
          features={CATALOG_ANALYTICS_FEATURES}
          operational={subscription.isOperational}
        />
      </ReportShell>
    );
  }

  const report = await getCatalogReport(pq);
  return (
    <ReportShell title="Analítica del catálogo" store={report.store} period={report.period} periodQuery={pq} tab="/catalogo" advanced={advanced}>
      <CatalogKpis report={report} />
      <section aria-label="Visitas en el tiempo" className="rounded-2xl border bg-card p-4 shadow-sm">
        <VisitsChart points={report.points} label="Gráfico de visitas del catálogo" />
      </section>
      <CatalogProducts items={report.products} />
      <div className="grid gap-4 md:grid-cols-2">
        <ShareBars title="De dónde llegan" items={shares(report.sources, TRAFFIC_SOURCE_LABELS)} empty="Sin visitas en este periodo." />
        <ShareBars title="Desde qué dispositivo" items={shares(report.devices, DEVICE_LABELS)} empty="Sin visitas en este periodo." />
      </div>
      <p className="text-xs text-muted-foreground">
        Las visitas se cuentan de forma anónima, sin datos personales. Los porcentajes de origen y dispositivo son sobre visitantes únicos. Para saber qué
        publicación te trae clientes, agrega <code>?utm_source=instagram</code> (o facebook, tiktok…) al enlace de tu catálogo.
      </p>
    </ReportShell>
  );
}
