import { formatMoney } from "@modaflow/ui/lib/format";
import { ShareButton } from "@/components/common/share-button";
import type { PublicProductDetail } from "@/types/catalog";

export function ProductInfo({ product, storeName, path }: { product: PublicProductDetail; storeName: string; path: string }) {
  return (
    <>
      <header className="grid gap-1">
        {product.category && <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{product.category}</p>}
        <div className="flex items-start justify-between gap-3">
          <h1 className="text-2xl font-extrabold tracking-tight">{product.name}</h1>
          <ShareButton
            title={product.name}
            text={`${product.name} · ${storeName}`}
            path={path}
            className="h-10 shrink-0 rounded-full border bg-white px-3.5 text-sm"
          />
        </div>
        <p className="text-2xl font-extrabold text-[color-mix(in_srgb,var(--brand)_80%,black)]">{formatMoney(product.price)}</p>
        <p className={product.available ? "text-sm font-semibold text-success-foreground" : "text-sm font-semibold text-destructive"}>
          {product.available ? "Disponible" : "Agotado"}
        </p>
      </header>
      {(product.brand || product.color) && (
        <p className="flex flex-wrap gap-x-4 text-sm">
          {product.brand && (
            <span>
              <b>Marca:</b> {product.brand}
            </span>
          )}
          {product.color && (
            <span>
              <b>Color:</b> {product.color}
            </span>
          )}
        </p>
      )}
    </>
  );
}
