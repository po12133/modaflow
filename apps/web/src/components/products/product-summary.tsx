import Link from "next/link";
import type { ReactNode } from "react";
import { Pencil, Sparkles } from "lucide-react";
import { Button } from "@modaflow/ui/components/ui/button";
import { formatMoney } from "@modaflow/ui/lib/format";
import { productFacts } from "@/lib/product-detail";
import type { ProductDetail } from "@/types";
import { StockBadge } from "./stock-badge";

export function ProductSummary({ product, children, actions }: { product: ProductDetail; children?: ReactNode; actions?: ReactNode }) {
  return (
    <section aria-labelledby="product-title" className="grid content-start gap-4">
      <div>
        <p className="font-mono text-xs text-muted-foreground">{product.sku}</p>
        <h1 id="product-title" className="text-2xl font-extrabold tracking-tight">
          {product.name}
        </h1>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="text-2xl font-extrabold text-primary">{formatMoney(product.salePrice)}</span>
          <StockBadge status={product.stockStatus} units={product.totalStock} />
          {product.aiAssisted && (
            <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs font-bold text-violet-strong">
              <Sparkles className="size-3" aria-hidden="true" /> Registrada con IA
            </span>
          )}
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-2 text-sm">
        {productFacts(product).map(([label, value]) => (
          <div key={label} className="rounded-xl bg-muted/70 px-3 py-2">
            <dt className="text-xs font-semibold text-muted-foreground">{label}</dt>
            <dd className="font-bold break-words">{value}</dd>
          </div>
        ))}
      </dl>
      {product.description && <p className="text-sm text-ink-2">{product.description}</p>}
      {product.tags.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label="Etiquetas">
          {product.tags.map((t) => (
            <li key={t} className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-violet-strong">
              {t}
            </li>
          ))}
        </ul>
      )}
      {children}
      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline" size="lg" className="h-11">
          <Link href={`/dashboard/productos/${product.id}/editar`}>
            <Pencil aria-hidden="true" /> Editar
          </Link>
        </Button>
        {actions}
      </div>
    </section>
  );
}
