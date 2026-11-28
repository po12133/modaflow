import Link from "next/link";
import { Check, ImageOff } from "lucide-react";
import { formatMoney } from "@modaflow/ui/lib/format";
import { cn } from "@modaflow/ui/lib/utils";
import type { ProductListItem } from "@/types";
import type { Selection } from "@/types/product-selection";
import { StockBadge } from "./stock-badge";

const CARD = "block h-full w-full overflow-hidden rounded-2xl border bg-card text-left shadow-sm active:scale-[0.99]";

function CardBody({ p, checked }: { p: ProductListItem; checked?: boolean }) {
  return (
    <>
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
        {checked !== undefined && (
          <span
            className={cn(
              "absolute top-2 right-2 grid size-7 place-items-center rounded-full border-2 shadow",
              checked ? "border-primary bg-primary text-white" : "border-white bg-white/80",
            )}
          >
            {checked && <Check className="size-4" aria-hidden="true" />}
          </span>
        )}
      </div>
      <div className="grid gap-0.5 p-2.5">
        <p className="line-clamp-2 text-sm leading-tight font-bold">{p.name}</p>
        <p className="text-base font-extrabold text-primary">{formatMoney(p.salePrice)}</p>
        <p className="truncate text-xs text-muted-foreground">{[p.sizes.length ? p.sizes.join(" · ") : "Talla única", p.color].filter(Boolean).join(" · ")}</p>
      </div>
    </>
  );
}

export function ProductCards({ items, selection }: { items: ProductListItem[]; selection: Selection }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {items.map((p) => (
        <li key={p.id}>
          {selection.active ? (
            <button
              type="button"
              aria-pressed={selection.ids.has(p.id)}
              onClick={() => selection.toggle(p.id)}
              className={cn(CARD, selection.ids.has(p.id) && "ring-2 ring-primary")}
            >
              <CardBody p={p} checked={selection.ids.has(p.id)} />
            </button>
          ) : (
            <Link href={`/dashboard/productos/${p.id}`} className={CARD}>
              <CardBody p={p} />
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}
