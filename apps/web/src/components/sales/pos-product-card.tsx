import { ImageOff } from "lucide-react";
import { formatMoney, variantLabel } from "@modaflow/ui/lib/format";
import { cn } from "@modaflow/ui/lib/utils";
import type { PosProduct } from "@/types";

export function PosProductCard({ product: p, inCart, onTap }: { product: PosProduct; inCart: number; onTap: () => void }) {
  const out = p.totalStock <= 0;
  const variants = p.variants.length === 1 ? variantLabel(p.variants[0]!) : `${p.variants.filter((v) => v.stock > 0).length} tallas/colores`;
  return (
    <button
      type="button"
      onClick={onTap}
      disabled={out}
      aria-label={`${p.name}, ${formatMoney(p.salePrice)}, ${out ? "agotado" : `${p.totalStock} disponibles`}${inCart ? `, ${inCart} en la venta` : ""}`}
      className={cn(
        "relative block w-full overflow-hidden rounded-2xl border bg-card text-left shadow-sm transition-transform active:scale-[0.98]",
        out && "opacity-60",
        inCart > 0 && "ring-2 ring-primary",
      )}
    >
      <div className="relative aspect-square bg-muted">
        {p.image?.thumbUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- signed S3 URL
          <img src={p.image.thumbUrl} alt="" loading="lazy" className="size-full object-cover" />
        ) : (
          <span className="grid size-full place-items-center text-muted-foreground">
            <ImageOff className="size-6" aria-hidden="true" />
          </span>
        )}
        {inCart > 0 && (
          <span className="absolute top-2 right-2 grid size-7 place-items-center rounded-full bg-primary text-xs font-extrabold text-white">{inCart}</span>
        )}
        {out && <span className="absolute inset-x-2 bottom-2 rounded-full bg-destructive px-2 py-0.5 text-center text-xs font-bold text-white">Agotado</span>}
      </div>
      <div className="grid gap-0.5 p-2.5">
        <span className="line-clamp-2 text-sm leading-tight font-bold">{p.name}</span>
        <span className="flex items-baseline justify-between gap-1">
          <b className="text-base">{formatMoney(p.salePrice)}</b>
          {!out && <span className="text-xs text-muted-foreground">{p.totalStock} disp.</span>}
        </span>
        <span className="truncate text-xs text-muted-foreground">{variants}</span>
      </div>
    </button>
  );
}
