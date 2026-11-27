import type { Metadata } from "next";
import { PlanCard } from "@/components/plans/plan-card";
import { VersionList } from "@/components/plans/version-list";
import { getMe } from "@/lib/dal";
import { todayInLaPaz } from "@/lib/expense-receipt";
import { getAdminPlans, getPlanQrs, getPlanVersions, getPlatformSettings } from "@/services/admin";

export const metadata: Metadata = { title: "Planes" };

export const instant = false;

export default async function PlansPage() {
  const [plans, me, settings, planQrs] = await Promise.all([getAdminPlans(), getMe(), getPlatformSettings(), getPlanQrs()]);
  const versions = await Promise.all(plans.map((p) => getPlanVersions(p.id)));
  const canEdit = me?.role === "SUPERADMIN";
  const qrs = new Map(planQrs.map((q) => [q.id, q]));
  const today = todayInLaPaz();
  return (
    <div className="grid gap-4">
      <h1 className="text-2xl font-extrabold tracking-tight">Planes</h1>
      <p className="text-sm text-muted-foreground">
        &quot;Actualizar&quot; corrige la versión vigente. &quot;Nueva versión&quot; publica condiciones nuevas para quienes contraten desde ahora; las tiendas
        actuales conservan su precio para siempre o hasta la fecha que elijas (aviso mínimo: {settings.priceNoticeDays} días). &quot;QR de pago&quot; carga el
        QR con el monto de cada versión; al publicar una versión nueva, sube su QR.
      </p>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {plans.map((p) => (
          <PlanCard key={p.id} plan={p} canEdit={canEdit} noticeDays={settings.priceNoticeDays} />
        ))}
      </ul>
      <section className="grid gap-3">
        <h2 className="text-lg font-extrabold">Versiones</h2>
        {plans.map((p, i) => (
          <div key={p.id} className="grid gap-2 rounded-2xl border bg-card p-4 shadow-sm">
            <b>{p.name}</b>
            <VersionList planId={p.id} versions={versions[i] ?? []} qrs={qrs} today={today} noticeDays={settings.priceNoticeDays} canEdit={canEdit} />
          </div>
        ))}
      </section>
    </div>
  );
}
