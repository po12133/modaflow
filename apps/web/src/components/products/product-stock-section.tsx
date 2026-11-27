import Link from "next/link";
import type { ProductDetail } from "@/types";
import { newRow, VariantEditor, type VariantMode, type VariantRow } from "./variant-editor";

interface Props {
  product: ProductDetail | undefined;
  variantMode: VariantMode;
  onVariantModeChange: (mode: VariantMode) => void;
  rows: VariantRow[];
  onRowsChange: (rows: VariantRow[]) => void;
  error: string | undefined;
}

function CurrentVariants({ product }: { product: ProductDetail }) {
  return (
    <div className="grid gap-2">
      <ul className="grid gap-1.5">
        {product.variants.map((v) => (
          <li key={v.id} className="flex items-center justify-between gap-2 rounded-xl bg-muted/70 px-3 py-2 text-sm">
            <span className="font-semibold">{[v.size || "Talla única", v.color].filter(Boolean).join(" · ")}</span>
            <span className="text-muted-foreground">
              {v.stock} {v.stock === 1 ? "unidad" : "unidades"} · <span className="font-mono text-xs">{v.sku}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">
        El stock se cambia con entradas, salidas o ajustes en{" "}
        <Link href={`/dashboard/productos/${product.id}`} className="font-semibold text-primary">
          el detalle del producto
        </Link>
        , para que quede en el historial.
      </p>
      <p className="mt-2 text-sm font-semibold text-ink-2">Agregar tallas o colores nuevos</p>
    </div>
  );
}

export function ProductStockSection({ product, variantMode, onVariantModeChange, rows, onRowsChange, error }: Props) {
  return (
    <section aria-labelledby="stock-title" className="grid gap-3 rounded-2xl border bg-card p-4 shadow-sm">
      <h2 id="stock-title" className="font-extrabold">
        {product ? "Tallas y stock" : "Tallas y cantidad"}
      </h2>
      {product && <CurrentVariants product={product} />}
      {!product ? (
        <VariantEditor mode={variantMode} onModeChange={onVariantModeChange} rows={rows} onRowsChange={onRowsChange} error={error} />
      ) : (
        <>
          {rows.length > 0 && <VariantEditor mode="sizes" onModeChange={() => undefined} rows={rows} onRowsChange={onRowsChange} error={error} />}
          <button
            type="button"
            onClick={() => onRowsChange([...rows, newRow()])}
            className="h-10 justify-self-start rounded-xl border bg-card px-3 text-sm font-semibold"
          >
            + Agregar talla
          </button>
        </>
      )}
    </section>
  );
}
