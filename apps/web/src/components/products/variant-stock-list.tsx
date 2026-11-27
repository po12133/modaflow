import { ArrowDownToLine } from "lucide-react";
import { Button } from "@modaflow/ui/components/ui/button";
import { variantLabel } from "@modaflow/ui/lib/format";
import { MovementDialog } from "@/components/inventory/movement-dialog";
import type { Variant } from "@/types";

interface Props {
  variants: Variant[];
  canOperate: boolean;
  canAdjust: boolean;
}

export function VariantStockList({ variants, canOperate, canAdjust }: Props) {
  return (
    <section aria-labelledby="stock-title" className="rounded-2xl border bg-card p-4 shadow-sm">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 id="stock-title" className="text-lg font-extrabold">
          Stock por talla
        </h2>
        {canOperate && (
          <MovementDialog
            variants={variants}
            canAdjust={canAdjust}
            trigger={
              <Button size="lg" className="h-11 font-bold">
                <ArrowDownToLine aria-hidden="true" /> Registrar movimiento
              </Button>
            }
          />
        )}
      </div>
      <ul className="grid gap-2 sm:grid-cols-2">
        {variants.map((v) => (
          <li key={v.id} className="flex items-center justify-between gap-3 rounded-xl bg-muted/70 px-3 py-2.5">
            <div className="min-w-0">
              <p className="font-bold">{variantLabel(v)}</p>
              <p className="truncate font-mono text-xs text-muted-foreground">{v.sku}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={v.stock === 0 ? "font-extrabold text-destructive" : "font-extrabold"}>{v.stock}</span>
              {canOperate && (
                <MovementDialog
                  variants={variants}
                  defaultVariantId={v.id}
                  canAdjust={canAdjust}
                  trigger={
                    <button type="button" className="h-9 rounded-lg border bg-card px-2.5 text-xs font-bold text-primary">
                      Mover
                    </button>
                  }
                />
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
