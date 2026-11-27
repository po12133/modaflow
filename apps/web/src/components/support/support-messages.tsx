import { formatDateTime } from "@modaflow/ui/lib/format";
import { cn } from "@modaflow/ui/lib/utils";
import type { SupportMessage } from "@/types/contact";

export function SupportMessages({ messages }: { messages: SupportMessage[] }) {
  if (messages.length === 0) return <p className="text-sm text-muted-foreground">Todavía no nos escribiste.</p>;
  return (
    <ul className="grid gap-2">
      {messages.map((m) => (
        <li key={m.id} className="grid gap-1 rounded-xl border px-3 py-2.5 text-sm">
          <span className="flex flex-wrap items-center justify-between gap-2">
            <b>{m.subject}</b>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-xs font-bold",
                m.status === "ATTENDED" ? "bg-success/15 text-success-foreground" : "bg-amber/15 text-[#7a4f00]",
              )}
            >
              {m.status === "ATTENDED" ? "Atendido" : "Recibido"}
            </span>
          </span>
          <span className="line-clamp-3 text-ink-2">{m.message}</span>
          <span className="text-xs text-muted-foreground">
            Enviado el {formatDateTime(m.createdAt)}
            {m.attendedAt ? ` · atendido el ${formatDateTime(m.attendedAt)}` : ""}
          </span>
        </li>
      ))}
    </ul>
  );
}
