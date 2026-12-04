import type { Metadata } from "next";
import { ChangePasswordForm, ProfileForm } from "@/components/account/account-forms";
import { Breadcrumbs } from "@/components/dashboard/breadcrumbs";
import { PageHeader } from "@/components/dashboard/common";
import { getAccountContext } from "@/lib/dal";
import { formatDate, ROLE_LABELS } from "@modaflow/ui/lib/format";

function DemoLocked() {
  return <p className="text-sm text-muted-foreground">No disponible en la cuenta de demostración. Crea tu propia cuenta para personalizarla.</p>;
}

export const metadata: Metadata = { title: "Mi cuenta" };

// Per-request page (reads the session through the API).
export const instant = false;

export default async function AccountPage() {
  const { me } = await getAccountContext();
  const demo = me.membership.demoMode !== null;

  return (
    <div className="grid gap-5">
      <Breadcrumbs items={[{ label: "Configuración", href: "/dashboard/ajustes" }, { label: "Mi cuenta" }]} />
      <PageHeader
        title="Mi cuenta"
        description={`${ROLE_LABELS[me.membership.role]} de ${me.membership.tenantName} · desde el ${formatDate(me.user.createdAt)}`}
      />
      <section aria-labelledby="profile" className="rounded-2xl border bg-card p-4 shadow-sm sm:p-6">
        <h2 id="profile" className="mb-4 text-lg font-extrabold">
          Perfil
        </h2>
        {demo ? <DemoLocked /> : <ProfileForm name={me.user.name} email={me.user.email} />}
      </section>
      <section aria-labelledby="password" className="rounded-2xl border bg-card p-4 shadow-sm sm:p-6">
        <h2 id="password" className="mb-1 text-lg font-extrabold">
          Contraseña
        </h2>
        <p className="mb-4 text-sm text-muted-foreground">Al cambiarla cerraremos tus sesiones en otros dispositivos.</p>
        {demo ? <DemoLocked /> : <ChangePasswordForm />}
      </section>
    </div>
  );
}
