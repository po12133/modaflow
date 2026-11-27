import Link from "next/link";
import { formatDateTime } from "@modaflow/ui/lib/format";
import type { EmailLogDetail } from "@/types/emails";
import { EmailStatusBadge } from "./email-status-badge";

export function EmailDetails({ email }: { email: EmailLogDetail }) {
  return (
    <dl className="grid gap-2 rounded-2xl border bg-card p-4 text-sm shadow-sm sm:grid-cols-2">
      <div>
        <dt className="text-xs text-muted-foreground">Estado</dt>
        <dd>
          <EmailStatusBadge status={email.status} />
        </dd>
      </div>
      <div>
        <dt className="text-xs text-muted-foreground">Fecha</dt>
        <dd>{formatDateTime(email.createdAt)}</dd>
      </div>
      <div className="sm:col-span-2">
        <dt className="text-xs text-muted-foreground">Para</dt>
        <dd className="break-all">{email.recipients.join(", ")}</dd>
      </div>
      {email.tenant && (
        <div>
          <dt className="text-xs text-muted-foreground">Negocio</dt>
          <dd>
            <Link href={`/negocios/${email.tenant.id}`} className="font-semibold text-primary hover:underline">
              {email.tenant.name}
            </Link>
          </dd>
        </div>
      )}
      {email.user && (
        <div>
          <dt className="text-xs text-muted-foreground">Usuario</dt>
          <dd>
            <Link href={`/usuarios/${email.user.id}`} className="font-semibold text-primary hover:underline">
              {email.user.name}
            </Link>
          </dd>
        </div>
      )}
      {email.staff && (
        <div>
          <dt className="text-xs text-muted-foreground">Reenviado por</dt>
          <dd>{email.staff.name}</dd>
        </div>
      )}
      {email.error && (
        <div className="sm:col-span-2">
          <dt className="text-xs text-muted-foreground">Error</dt>
          <dd className="break-all font-semibold text-destructive">{email.error}</dd>
        </div>
      )}
    </dl>
  );
}
