import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { ApiError } from "@/lib/api";
import { getMe } from "@/lib/dal";
import { getAdminUser } from "@/services/admin";
import { UserFacts, UserStatusAction } from "@/components/users/user-detail";
import { Panel } from "@modaflow/ui/components/panel";

export const metadata: Metadata = { title: "Usuario" };

export const instant = false;

export default async function UserPage({ params }: PageProps<"/usuarios/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [user, me] = await Promise.all([
    getAdminUser(id).catch((e: unknown) => {
      if (e instanceof ApiError && e.status === 404) notFound();
      throw e;
    }),
    getMe(),
  ]);
  const canEdit = me?.role === "SUPERADMIN";
  return (
    <div className="grid gap-4">
      <Link href="/usuarios" className="inline-flex items-center gap-1 justify-self-start text-sm font-semibold text-primary">
        <ChevronLeft className="size-4" aria-hidden="true" /> Usuarios
      </Link>
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight">{user.name}</h1>
        <p className="text-sm text-muted-foreground">{user.email}</p>
      </header>
      {canEdit && <UserStatusAction user={user} />}
      <UserFacts user={user} />
      <Panel title="Negocios asociados">
        <ul className="divide-y text-sm">
          {user.memberships.map((m) => (
            <li key={m.tenant.id} className="flex justify-between py-2">
              <Link href={`/negocios/${m.tenant.id}`} className="font-bold text-primary">
                {m.tenant.name}
              </Link>
              <span className="text-xs font-semibold">{m.role}</span>
            </li>
          ))}
        </ul>
      </Panel>
      <p className="text-xs text-muted-foreground">
        Las contraseñas no se ven ni se cambian desde aquí. El usuario puede recuperar el acceso con “¿Olvidaste tu contraseña?”.
      </p>
    </div>
  );
}
