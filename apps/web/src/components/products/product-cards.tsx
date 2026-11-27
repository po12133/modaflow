import Link from "next/link";
import { ImageOff } from "lucide-react";
import { formatMoney } from "@modaflow/ui/lib/format";
import type { ProductListItem } from "@/types";
import { StockBadge } from "./stock-badge";

export function ProductCards({ items }: { items: ProductListItem[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 lg:hidden">
      {items.map((p) => (
        <li key={p.id}>
          <Link href={`/dashboard/productos/${p.id}`} className="block overflow-hidden rounded-2xl border bg-card shadow-sm active:scale-[0.99]">
            <div className="relative aspect-[4/5] bg-muted">
              {p.image?.thumbUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- signed S3 URL
                <img src={p.image.thumbUrl} alt="" loading="lazy" className="size-full object-cover" />
              ) : (
                <span className="grid size-full place-items-center text-muted-foreground">
                  <ImageOff className="size-6" aria-hidden="true" />
                </span>
              )}
              <StockBadge status={p.stockStatus} units={p.totalStock} className="absolute bottom-2 left-2 shadow" />
            </div>
            <div className="grid gap-0.5 p-2.5">
              <p className="line-clamp-2 text-sm leading-tight font-bold">{p.name}</p>
              <p className="text-base font-extrabold text-primary">{formatMoney(p.salePrice)}</p>
              <p className="truncate text-xs text-muted-foreground">
                {[p.sizes.length ? p.sizes.join(" · ") : "Talla única", p.color].filter(Boolean).join(" · ")}
              </p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
