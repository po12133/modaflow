import Link from "next/link";
import { CircleX, Package, TriangleAlert } from "lucide-react";
import { formatNumber } from "@modaflow/ui/lib/format";
import { cn } from "@modaflow/ui/lib/utils";
import type { InventoryResponse } from "@/types";

export function InventoryKpis({ summary, active }: { summary: InventoryResponse["summary"]; active: string | undefined }) {
  const kpis = [
    {
      label: "Unidades en tienda",
      value: summary.units,
      sub: `${summary.products} productos`,
      icon: Package,
      tone: "bg-secondary text-primary",
      filter: undefined,
    },
    { label: "Stock bajo", value: summary.lowStock, sub: "Ver productos", icon: TriangleAlert, tone: "bg-amber/15 text-[#a2620a]", filter: "low_stock" },
    { label: "Agotados", value: summary.outOfStock, sub: "Ver productos", icon: CircleX, tone: "bg-destructive/10 text-destructive", filter: "out_of_stock" },
  ];
  return (
    <div className="mb-4 grid grid-cols-3 gap-2">
      {kpis.map(({ label, value, sub, icon: Icon, tone, filter }) => (
        <Link
          key={label}
          href={filter ? `/dashboard/inventario?availability=${filter}` : "/dashboard/inventario"}
          aria-current={active === filter ? "true" : undefined}
          className={cn("grid gap-1 rounded-2xl border bg-card p-3 shadow-sm", active === filter && filter && "border-primary")}
        >
          <span className={cn("grid size-8 place-items-center rounded-lg", tone)}>
            <Icon className="size-4" aria-hidden="true" />
          </span>
          <span className="text-xs font-semibold text-muted-foreground">{label}</span>
          <span className="text-xl font-extrabold">{formatNumber(value)}</span>
          <span className="hidden text-xs text-muted-foreground sm:block">{sub}</span>
        </Link>
      ))}
    </div>
  );
}
