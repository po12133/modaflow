import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@modaflow/ui/components/ui/dialog";
import { formatMoney, variantLabel } from "@modaflow/ui/lib/format";
import { cn } from "@modaflow/ui/lib/utils";
import type { PosProduct, Variant } from "@/types";
import type { PosCartLine } from "@/types/pos";

interface Props {
  product: PosProduct | null;
  cart: PosCartLine[];
  onPick: (product: PosProduct, variant: Variant) => void;
  onClose: () => void;
}

export function VariantPickerDialog({ product, cart, onPick, onClose }: Props) {
  return (
    <Dialog open={Boolean(product)} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{product?.name}</DialogTitle>
          <DialogDescription>Elige la talla o el color · {product ? formatMoney(product.salePrice) : ""}</DialogDescription>
        </DialogHeader>
        <ul className="grid grid-cols-2 gap-2">
          {product?.variants.map((v) => {
            const left = v.stock - (cart.find((l) => l.variantId === v.id)?.quantity ?? 0);
            return (
              <li key={v.id}>
                <button
                  type="button"
                  disabled={left <= 0}
                  onClick={() => {
                    onPick(product, v);
                    onClose();
                  }}
                  className="grid min-h-16 w-full content-center gap-0.5 rounded-xl border bg-card px-3 py-2 text-left disabled:opacity-40"
                >
                  <span className="font-bold">{variantLabel(v)}</span>
                  <span className={cn("text-xs", v.stock <= 0 ? "font-bold text-destructive" : "text-muted-foreground")}>
                    {v.stock <= 0 ? "Agotado" : `${left} disponible${left === 1 ? "" : "s"}`}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
