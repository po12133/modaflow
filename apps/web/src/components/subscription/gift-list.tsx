import { Gift } from "lucide-react";
import { formatDate } from "@modaflow/ui/lib/format";
import { cn } from "@modaflow/ui/lib/utils";
import type { DiscountGift } from "@modaflow/ui/types/billing";

function status(g: DiscountGift): string {
  if (g.status === "PENDING") return "Aplicándose…";
  if (g.status === "REJECTED") return `No se aplicó${g.note ? `: ${g.note}` : "."}`;
  return g.periodStart && g.periodEnd ? `Del ${formatDate(g.periodStart)} al ${formatDate(g.periodEnd)}.` : "Aplicado.";
}

export function GiftList({ gifts }: { gifts: DiscountGift[] }) {
  if (gifts.length === 0) return null;
  return (
    <ul className="grid gap-2" aria-label="Códigos de tiempo gratis">
      {gifts.map((g) => (
        <li key={g.id} className={cn("flex items-start gap-2 rounded-xl px-3 py-2 text-sm", g.status === "REJECTED" ? "bg-destructive/5" : "bg-secondary/60")}>
          <Gift className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
          <span>
            <b>{g.code}</b>: {g.gift}. <span className="text-muted-foreground">{status(g)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
