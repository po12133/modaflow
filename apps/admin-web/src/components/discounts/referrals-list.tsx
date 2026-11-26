import Link from "next/link";
import { formatDate } from "@modaflow/ui/lib/format";
import type { ReferralRow } from "@/types/discounts";

function reward(r: ReferralRow) {
  if (!r.referrerRewardedAt) return "Todavía no paga su primer plan";
  if (!r.referrerRewardDays) return `Pagó el ${formatDate(r.referrerRewardedAt)} · sin días gratis (recompensa en 0 o tienda que invitó suspendida)`;
  return `Pagó el ${formatDate(r.referrerRewardedAt)} · ${r.referrerRewardDays} días gratis para quien invitó`;
}

export function ReferralsList({ rows }: { rows: ReferralRow[] }) {
  if (rows.length === 0) return <p className="text-sm text-muted-foreground">Ninguna tienda usó todavía un código de invitación.</p>;
  return (
    <ul className="grid gap-2">
      {rows.map((r) => (
        <li key={r.id} className="grid gap-0.5 rounded-xl border px-3 py-2 text-sm">
          <span>
            <Link href={`/negocios/${r.tenant.id}`} className="font-bold text-primary">
              {r.tenant.name}
            </Link>
            {" invitada por "}
            {r.referrer ? (
              <Link href={`/negocios/${r.referrer.id}`} className="font-bold text-primary">
                {r.referrer.name}
              </Link>
            ) : (
              "una tienda eliminada"
            )}
            <span className="text-xs text-muted-foreground"> · {formatDate(r.createdAt)}</span>
          </span>
          <span className="text-xs text-muted-foreground">{reward(r)}</span>
        </li>
      ))}
    </ul>
  );
}
