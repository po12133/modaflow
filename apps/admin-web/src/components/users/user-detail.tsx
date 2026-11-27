import { userStatusAction } from "@/actions/admin";
import { ActionDialog } from "@/components/action-dialog";
import { Panel } from "@modaflow/ui/components/panel";
import { formatDate, formatDateTime } from "@modaflow/ui/lib/format";
import type { AdminUserRow } from "@/types/admin";

type User = AdminUserRow & { activeSessions: number };

export function UserStatusAction({ user }: { user: User }) {
  return user.status === "SUSPENDED" ? (
    <ActionDialog
      trigger="Reactivar acceso"
      title="Reactivar acceso"
      description="El usuario podrá iniciar sesión otra vez."
      confirm="Reactivar"
      action={userStatusAction.bind(null, user.id, "ACTIVE")}
    />
  ) : (
    <ActionDialog
      trigger="Suspender acceso"
      title="Suspender acceso"
      description="Se cierran sus sesiones y no podrá iniciar sesión. Sus negocios no se eliminan."
      confirm="Suspender"
      danger
      action={userStatusAction.bind(null, user.id, "SUSPENDED")}
    />
  );
}

export function UserFacts({ user }: { user: User }) {
  return (
    <Panel title="Datos">
      <dl className="grid grid-cols-2 gap-2 text-sm">
        <div>
          <dt className="text-xs text-muted-foreground">Estado</dt>
          <dd className="font-bold">{user.status === "SUSPENDED" ? `Suspendido · ${user.suspendedReason ?? ""}` : "Activo"}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Registro</dt>
          <dd>{formatDate(user.createdAt)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Último acceso</dt>
          <dd>{user.lastLoginAt ? formatDateTime(user.lastLoginAt) : "—"}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Sesiones activas</dt>
          <dd>{user.activeSessions}</dd>
        </div>
      </dl>
    </Panel>
  );
}
