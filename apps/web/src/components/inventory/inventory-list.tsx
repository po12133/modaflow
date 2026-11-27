import Link from "next/link";
import { variantLabel } from "@modaflow/ui/lib/format";
import { cn } from "@modaflow/ui/lib/utils";
import { StockBadge } from "@/components/products/stock-badge";
import type { InventoryItem, Variant } from "@/types";
import { MovementDialog } from "./movement-dialog";

interface Props {
  items: InventoryItem[];
  canOperate: boolean;
  canAdjust: boolean;
}

function VariantChip({ item, variant: v, canOperate, canAdjust }: { item: InventoryItem; variant: Variant } & Omit<Props, "items">) {
  const content = (
    <>
      {variantLabel(v)} <b className="ml-1">{v.stock}</b>
    </>
  );
  if (!canOperate) return <span className="rounded-lg border bg-muted/60 px-2.5 py-1.5 text-sm font-semibold">{content}</span>;
  return (
    <MovementDialog
      variants={item.variants}
      defaultVariantId={v.id}
      canAdjust={canAdjust}
      trigger={
        <button
          type="button"
          className={cn(
            "rounded-lg border px-2.5 py-1.5 text-sm font-semibold",
            v.stock === 0 ? "border-destructive/30 bg-destructive/5 text-destructive" : "bg-muted/60",
          )}
          aria-label={`${variantLabel(v)}: ${v.stock} en stock. Registrar movimiento`}
        >
          {content}
        </button>
      }
    />
  );
}

export function InventoryList({ items, canOperate, canAdjust }: Props) {
  if (items.length === 0)
    return <p className="rounded-2xl border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">No hay productos para mostrar.</p>;
  return (
    <ul className="grid gap-3">
      {items.map((p) => (
        <li key={p.id} className="rounded-2xl border bg-card p-3.5 shadow-sm">
          <div className="mb-2 flex items-start justify-between gap-2">
            <div className="min-w-0">
              <Link href={`/dashboard/productos/${p.id}`} className="block truncate font-bold hover:text-primary">
                {p.name}
              </Link>
              <p className="text-xs text-muted-foreground">
                <span className="font-mono">{p.sku}</span>
                {p.category && ` · ${p.category}`}
              </p>
            </div>
            <StockBadge status={p.stockStatus} units={p.totalStock} />
          </div>
          <ul className="flex flex-wrap gap-1.5">
            {p.variants.map((v) => (
              <li key={v.id}>
                <VariantChip item={p} variant={v} canOperate={canOperate} canAdjust={canAdjust} />
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}
