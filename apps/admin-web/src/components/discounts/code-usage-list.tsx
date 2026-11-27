import Link from "next/link";
import { formatDate } from "@modaflow/ui/lib/format";
import { USAGE_KIND_LABELS } from "@/config/discounts";
import type { CodeUsageRow } from "@/types/discounts";

export function CodeUsageList({ rows }: { rows: CodeUsageRow[] }) {
  if (rows.length === 0) return <p className="text-sm text-muted-foreground">Ninguna tienda usó todavía un código.</p>;
  return (
    <ul className="grid gap-2">
      {rows.map((r) => (
        <li key={`${r.kind}-${r.id}`} className="grid gap-0.5 rounded-xl border px-3 py-2 text-sm">
          <span className="flex flex-wrap items-baseline gap-2">
            <Link href={`/negocios/${r.tenant.id}`} className="font-bold text-primary">
              {r.tenant.name}
            </Link>
            <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-bold">{USAGE_KIND_LABELS[r.kind]}</span>
            <b className="font-mono text-xs">{r.code}</b>
            <span className="text-xs text-muted-foreground">{formatDate(r.createdAt)}</span>
          </span>
          <span className="text-xs">
            {r.benefit}
            {r.referrer && (
              <>
                {" · invitada por "}
                <Link href={`/negocios/${r.referrer.id}`} className="font-semibold text-primary">
                  {r.referrer.name}
                </Link>
              </>
            )}
          </span>
          <span className="text-xs text-muted-foreground">{r.status}</span>
        </li>
      ))}
    </ul>
  );
}
