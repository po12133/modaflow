import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { formatDateTime } from "@modaflow/ui/lib/format";
import { cn } from "@modaflow/ui/lib/utils";
import { CONTACT_SOURCE_LABELS } from "@/config/contact";
import type { ContactMessageRow } from "@/types/contact";
import { ContactStatusButton } from "./contact-status-button";

const replyLink = (m: ContactMessageRow) => `mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`;

export function ContactMessageList({ items }: { items: ContactMessageRow[] }) {
  if (items.length === 0) return <p className="rounded-2xl border bg-card p-6 text-center text-sm text-muted-foreground">No hay mensajes.</p>;
  return (
    <ul className="grid gap-3">
      {items.map((m) => (
        <li key={m.id} className={cn("grid gap-2 rounded-2xl border bg-card p-4 shadow-sm", m.status === "NEW" && "border-primary/40")}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="grid min-w-0 gap-0.5">
              <span className="flex flex-wrap items-center gap-2">
                <b>{m.subject}</b>
                <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-bold">{CONTACT_SOURCE_LABELS[m.source]}</span>
                {m.status === "NEW" && <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-white">Nuevo</span>}
              </span>
              <span className="text-sm">
                {m.name}
                {m.tenant && (
                  <>
                    {" · "}
                    <Link href={`/negocios/${m.tenant.id}`} className="font-semibold text-primary">
                      {m.tenant.name}
                    </Link>
                  </>
                )}
              </span>
              <span className="text-xs text-muted-foreground">{formatDateTime(m.createdAt)}</span>
            </div>
            <ContactStatusButton id={m.id} status={m.status} />
          </div>
          <p className="text-sm whitespace-pre-line text-ink-2">{m.message}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <a href={replyLink(m)} className="inline-flex items-center gap-1.5 font-semibold text-primary">
              <Mail className="size-4" aria-hidden="true" /> Responder a {m.email}
            </a>
            {m.phone && (
              <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                <Phone className="size-4" aria-hidden="true" /> {m.phone}
              </span>
            )}
            {m.attendedAt && (
              <span className="text-xs text-muted-foreground">
                Atendido el {formatDateTime(m.attendedAt)}
                {m.attendedBy ? ` por ${m.attendedBy.name}` : ""}
              </span>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
