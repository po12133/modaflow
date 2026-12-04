import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { ConvertDemoButton } from "@/components/demo/convert-demo-button";
import { SubscriptionActions } from "@/components/subscription-actions";
import { TenantConsumption } from "@/components/consumption/tenant-consumption";
import { TenantHistory } from "@/components/tenant-history";
import { TenantOverview } from "@/components/tenant-overview";
import { ApiError } from "@/lib/api";
import { getMe } from "@/lib/dal";
import { getAdminPlans, getAdminTenant } from "@/services/admin";
import { getTenantConsumption } from "@/services/consumption";

export const metadata: Metadata = { title: "Negocio" };

export const instant = false;

export default async function TenantPage({ params }: PageProps<"/negocios/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [tenant, plans, me, usage] = await Promise.all([
    getAdminTenant(id).catch((e: unknown) => {
      if (e instanceof ApiError && e.status === 404) notFound();
      throw e;
    }),
    getAdminPlans(),
    getMe(),
    getTenantConsumption(id).catch(() => null),
  ]);
  const owner = tenant.memberships.find((m) => m.role === "OWNER")?.user;
  return (
    <div className="grid gap-4">
      <Link href="/negocios" className="inline-flex items-center gap-1 justify-self-start text-sm font-semibold text-primary">
        <ChevronLeft className="size-4" aria-hidden="true" /> Negocios
      </Link>
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight">
          {tenant.name}
          {tenant.demoMode && <span className="ml-2 align-middle text-xs font-bold text-violet-strong">Demo</span>}
        </h1>
        {owner && (
          <p className="text-sm text-muted-foreground">
            {owner.name} · {owner.email}
          </p>
        )}
      </header>
      {me?.role === "SUPERADMIN" && <SubscriptionActions tenant={tenant} plans={plans} />}
      {me?.role === "SUPERADMIN" && !tenant.demoMode && <ConvertDemoButton tenantId={tenant.id} />}
      <TenantOverview tenant={tenant} />
      {usage && <TenantConsumption tenantId={tenant.id} usage={usage} />}
      <TenantHistory tenant={tenant} />
    </div>
  );
}
