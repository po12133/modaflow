import Link from "next/link";
import { ChevronRight, Shirt } from "lucide-react";
import { StockBadge } from "@/components/products/stock-badge";
import { formatMoney } from "@modaflow/ui/lib/format";
import type { ProductListItem } from "@/lib/types";

function ProductRow({ product }: { product: ProductListItem }) {
  const thumb = product.image?.thumbUrl ?? product.image?.url;
  return (
    <li>
      <Link href={`/dashboard/productos/${product.id}`} className="flex items-center gap-3 rounded-xl p-2 hover:bg-muted/60">
        <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-muted">
          {thumb ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={thumb} alt="" className="size-full object-cover" loading="lazy" />
          ) : (
            <Shirt className="size-5 text-muted-foreground" aria-hidden="true" />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-bold">{product.name}</span>
          <span className="block text-xs text-muted-foreground">{formatMoney(product.salePrice)}</span>
        </span>
        <StockBadge status={product.stockStatus} units={product.totalStock} />
        <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      </Link>
    </li>
  );
}

export function RecentProducts({ products, total }: { products: ProductListItem[]; total: number }) {
  return (
    <section aria-labelledby="recent-products-title" className="grid gap-3 rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 id="recent-products-title" className="font-extrabold">
          Productos
        </h2>
        <Link href="/dashboard/productos" className="text-sm font-bold text-primary">
          Ver todos ({total})
        </Link>
      </div>
      {products.length > 0 ? (
        <>
          <p className="text-xs font-semibold text-muted-foreground">Últimos ingresados</p>
          <ul className="-mx-2 grid gap-1">
            {products.map((product) => (
              <ProductRow key={product.id} product={product} />
            ))}
          </ul>
        </>
      ) : (
        <p className="text-sm text-muted-foreground">
          Todavía no registraste prendas.{" "}
          <Link href="/dashboard/productos/nuevo" className="font-bold text-primary">
            Registrar la primera
          </Link>
        </p>
      )}
    </section>
  );
}
