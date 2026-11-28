import type { Metadata } from "next";
import Link from "next/link";
import { CatalogUpsell } from "@/components/catalog-admin/catalog-status";
import { SettingsForm } from "@/components/catalog-admin/settings-form";
import { PageHeader } from "@/components/dashboard/common";
import { getDashboardContext } from "@/lib/dal";
import { getCatalogSettings } from "@/services/catalog";
import { Breadcrumbs } from "@/components/dashboard/breadcrumbs";

export const metadata: Metadata = { title: "Configuración del catálogo" };

export const instant = false;

export default async function CatalogSettingsPage() {
  const [{ me, subscription }, settings] = await Promise.all([getDashboardContext(), getCatalogSettings()]);
  const canEdit = settings.planAllowsCatalog && me.membership.role !== "SELLER";
  return (
    <div className="grid gap-5">
      <Breadcrumbs items={[{ label: "Catálogo", href: "/dashboard/catalogo" }, { label: "Configuración" }]} />
      <PageHeader title="Configuración del catálogo" description="Una plantilla adaptada a la identidad de tu tienda." />
      {!settings.planAllowsCatalog && <CatalogUpsell operational={subscription.isOperational} />}
      <section className="rounded-2xl border bg-card p-4 shadow-sm">
        <SettingsForm settings={settings} disabled={!canEdit} />
      </section>
      <p className="text-sm text-muted-foreground">
        El nombre, la descripción, el logo, los colores y el WhatsApp del catálogo son los de tu tienda. Cámbialos en{" "}
        <Link href="/dashboard/configuracion" className="font-semibold text-primary hover:underline">
          Configuración → Tienda
        </Link>
        .
      </p>
    </div>
  );
}
