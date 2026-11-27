import Link from "next/link";
import { formatDateTime } from "@modaflow/ui/lib/format";
import type { EmailLogRow } from "@/types/emails";
import { EmailStatusBadge } from "./email-status-badge";
import { ResendButton } from "./resend-button";

export function EmailLogList({ items, canResend }: { items: EmailLogRow[]; canResend: boolean }) {
  if (items.length === 0) return <p className="rounded-2xl border bg-card p-4 text-sm text-muted-foreground">No hay correos con estos filtros.</p>;
  return (
    <ul className="divide-y overflow-hidden rounded-2xl border bg-card text-sm shadow-sm">
      {items.map((e) => (
        <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 p-3.5">
          <Link href={`/correos/${e.id}`} className="grid min-w-0 flex-1 gap-0.5">
            <span className="flex flex-wrap items-center gap-2">
              <b>{e.label}</b>
              <EmailStatusBadge status={e.status} />
              {e.resendOfId && <span className="text-xs font-semibold text-muted-foreground">Reenvío{e.staff ? ` de ${e.staff.name}` : ""}</span>}
            </span>
            <span className="truncate text-ink-2">{e.subject}</span>
            <span className="truncate text-xs text-muted-foreground">
              {formatDateTime(e.createdAt)} · {e.recipients.join(", ")}
              {e.tenant ? ` · ${e.tenant.name}` : e.user ? ` · ${e.user.name}` : ""}
            </span>
            {e.error && (
              <span className="truncate text-xs font-semibold text-destructive" title={e.error}>
                {e.error}
              </span>
            )}
          </Link>
          {canResend && e.resendable && <ResendButton id={e.id} />}
        </li>
      ))}
    </ul>
  );
}
