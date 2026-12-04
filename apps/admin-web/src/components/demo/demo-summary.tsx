import { formatDateTime, formatNumber } from "@modaflow/ui/lib/format";
import { cn } from "@modaflow/ui/lib/utils";
import Link from "next/link";
import type { DemoStatus } from "@/types/demo";

const MODE_LABEL = { LIVE: "Publicada", PREPARING: "En preparación" } as const;

function Item({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-semibold text-muted-foreground">{label}</dt>
      <dd className="text-sm font-bold">{children}</dd>
    </div>
  );
}

export function DemoSummary({ demo }: { demo: DemoStatus }) {
  return (
    <section aria-labelledby="demo-summary" className="grid gap-3 rounded-2xl border bg-card p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="demo-summary" className="text-lg font-extrabold">
          <Link href={`/negocios/${demo.tenantId}`} className="text-primary hover:underline">
            {demo.name}
          </Link>
        </h2>
        <span
          className={cn(
            "rounded-full px-2.5 py-0.5 text-xs font-bold",
            demo.mode === "LIVE" ? "bg-success/15 text-success-foreground" : "bg-muted text-muted-foreground",
          )}
        >
          {MODE_LABEL[demo.mode]}
        </span>
      </div>
      <dl className="grid gap-3 sm:grid-cols-4">
        <Item label="Cuenta">{demo.owner?.email ?? "Sin propietario"}</Item>
        <Item label="Productos activos">{formatNumber(demo.products)}</Item>
        <Item label="Ventas">{formatNumber(demo.sales)}</Item>
        <Item label="Base guardada">{demo.base ? `${formatDateTime(demo.base.savedAt)} · ${formatNumber(demo.base.files)} archivos` : "Todavía no"}</Item>
      </dl>
      {demo.base?.restoredAt && <p className="text-xs text-muted-foreground">Última restauración: {formatDateTime(demo.base.restoredAt)}</p>}
    </section>
  );
}
