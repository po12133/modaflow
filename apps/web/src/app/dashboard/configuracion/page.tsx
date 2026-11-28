import type { Metadata } from "next";
import { updateStoreAction } from "@/actions/store";
import { Breadcrumbs } from "@/components/dashboard/breadcrumbs";
import { PageHeader } from "@/components/dashboard/common";
import { StoreForm } from "@/components/store/store-form";
import { StoreIdentity } from "@/components/store/store-identity";
import { getDashboardContext } from "@/lib/dal";
import { getCatalogSettings } from "@/services/catalog";
import { siteOrigin } from "@/services/site";
import { formatDate } from "@modaflow/ui/lib/format";

export const metadata: Metadata = { title: "Datos de la tienda" };

// Per-request page (reads the session through the API).
export const instant = false;

export default async function StoreSettingsPage() {
  const [{ me, store }, settings, origin] = await Promise.all([getDashboardContext(), getCatalogSettings(), siteOrigin()]);
  const canEdit = me.membership.role === "OWNER" || me.membership.role === "ADMIN";

  return (
    <div className="grid gap-5">
      <Breadcrumbs items={[{ label: "Configuración", href: "/dashboard/ajustes" }, { label: "Tienda" }]} />
      <PageHeader title="Datos de la tienda" description={`Última actualización: ${formatDate(store.updatedAt)}`} />
      <StoreIdentity settings={settings} origin={origin} canEdit={canEdit} />
      <section className="rounded-2xl border bg-card p-4 shadow-sm sm:p-6">
        {canEdit ? (
          <StoreForm action={updateStoreAction} store={store} submitLabel="Guardar cambios" />
        ) : (
          <p className="text-sm text-muted-foreground">Solo la persona propietaria o administradora puede modificar la tienda.</p>
        )}
      </section>
    </div>
  );
}
