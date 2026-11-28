import Link from "next/link";
import { formatMoney } from "@modaflow/ui/lib/format";
import { cn } from "@modaflow/ui/lib/utils";
import type { ProductListItem } from "@/types";
import type { Selection } from "@/types/product-selection";
import { StockBadge } from "./stock-badge";

const WIDE = "hidden md:table-cell";

const HEADERS: [string, string][] = [
  ["Producto", "px-3 py-3 sm:px-4"],
  ["Categoría", `${WIDE} px-3 py-3`],
  ["Tallas", `${WIDE} px-3 py-3`],
  ["Color", `${WIDE} px-3 py-3`],
  ["Precio", "px-3 py-3 text-right"],
  ["Stock", "px-3 py-3"],
];

export function ProductTable({ items, selection }: { items: ProductListItem[]; selection: Selection }) {
  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
      <table className="w-full text-sm">
        <caption className="sr-only">Productos</caption>
        <thead className="bg-background text-left text-xs font-extrabold tracking-wide text-muted-foreground uppercase">
          <tr>
            {selection.active && (
              <th scope="col" className="w-10 pl-3">
                <span className="sr-only">Seleccionar</span>
              </th>
            )}
            {HEADERS.map(([label, cls]) => (
              <th key={label} scope="col" className={cls}>
                {label}
              </th>
            ))}
            <th scope="col" className="hidden px-4 py-3 text-right lg:table-cell">
              <span className="sr-only">Acciones</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((p) => (
            <tr
              key={p.id}
              onClick={selection.active ? () => selection.toggle(p.id) : undefined}
              className={cn("border-t", selection.active && "cursor-pointer", selection.ids.has(p.id) && "bg-primary/5")}
            >
              {selection.active && (
                <td className="pl-3">
                  <input
                    type="checkbox"
                    checked={selection.ids.has(p.id)}
                    onChange={() => selection.toggle(p.id)}
                    onClick={(e) => e.stopPropagation()}
                    aria-label={`Seleccionar ${p.name}`}
                    className="size-5 accent-primary"
                  />
                </td>
              )}
              <td className="px-3 py-2.5 sm:px-4">
                <div className="flex items-center gap-3">
                  <span className="size-11 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {p.image?.thumbUrl && (
                      // eslint-disable-next-line @next/next/no-img-element -- signed S3 URL
                      <img src={p.image.thumbUrl} alt="" loading="lazy" className="size-full object-cover" />
                    )}
                  </span>
                  <span className="min-w-0">
                    {selection.active ? (
                      <span className="line-clamp-2 font-bold">{p.name}</span>
                    ) : (
                      <Link href={`/dashboard/productos/${p.id}`} className="line-clamp-2 font-bold hover:text-primary">
                        {p.name}
                      </Link>
                    )}
                    <span className="font-mono text-xs text-muted-foreground">{p.sku}</span>
                  </span>
                </div>
              </td>
              <td className={`${WIDE} px-3 py-2.5 text-muted-foreground`}>{p.category?.name ?? "—"}</td>
              <td className={`${WIDE} px-3 py-2.5`}>{p.sizes.length ? p.sizes.join(", ") : "Única"}</td>
              <td className={`${WIDE} px-3 py-2.5`}>{p.color ?? "—"}</td>
              <td className="px-3 py-2.5 text-right font-bold whitespace-nowrap">{formatMoney(p.salePrice)}</td>
              <td className="px-3 py-2.5">
                <StockBadge status={p.stockStatus} units={p.totalStock} />
              </td>
              <td className="hidden px-4 py-2.5 text-right whitespace-nowrap lg:table-cell">
                <Link href={`/dashboard/productos/${p.id}/editar`} className="font-semibold text-primary">
                  Editar
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
