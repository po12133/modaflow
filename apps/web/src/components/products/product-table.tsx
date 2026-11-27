import Link from "next/link";
import { formatMoney } from "@modaflow/ui/lib/format";
import type { ProductListItem } from "@/types";
import { StockBadge } from "./stock-badge";

const HEADERS: [string, string][] = [
  ["Producto", "px-4 py-3"],
  ["Categoría", "px-3 py-3"],
  ["Tallas", "px-3 py-3"],
  ["Color", "px-3 py-3"],
  ["Precio", "px-3 py-3 text-right"],
  ["Stock", "px-3 py-3"],
];

export function ProductTable({ items }: { items: ProductListItem[] }) {
  return (
    <div className="hidden overflow-hidden rounded-2xl border bg-card shadow-sm lg:block">
      <table className="w-full text-sm">
        <caption className="sr-only">Productos</caption>
        <thead className="bg-background text-left text-xs font-extrabold tracking-wide text-muted-foreground uppercase">
          <tr>
            {HEADERS.map(([label, cls]) => (
              <th key={label} scope="col" className={cls}>
                {label}
              </th>
            ))}
            <th scope="col" className="px-4 py-3 text-right">
              <span className="sr-only">Acciones</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((p) => (
            <tr key={p.id} className="border-t">
              <td className="px-4 py-2.5">
                <div className="flex items-center gap-3">
                  <span className="size-11 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {p.image?.thumbUrl && (
                      // eslint-disable-next-line @next/next/no-img-element -- signed S3 URL
                      <img src={p.image.thumbUrl} alt="" loading="lazy" className="size-full object-cover" />
                    )}
                  </span>
                  <span className="min-w-0">
                    <Link href={`/dashboard/productos/${p.id}`} className="block truncate font-bold hover:text-primary">
                      {p.name}
                    </Link>
                    <span className="font-mono text-xs text-muted-foreground">{p.sku}</span>
                  </span>
                </div>
              </td>
              <td className="px-3 py-2.5 text-muted-foreground">{p.category?.name ?? "—"}</td>
              <td className="px-3 py-2.5">{p.sizes.length ? p.sizes.join(", ") : "Única"}</td>
              <td className="px-3 py-2.5">{p.color ?? "—"}</td>
              <td className="px-3 py-2.5 text-right font-bold">{formatMoney(p.salePrice)}</td>
              <td className="px-3 py-2.5">
                <StockBadge status={p.stockStatus} units={p.totalStock} />
              </td>
              <td className="px-4 py-2.5 text-right">
                <Link href={`/dashboard/productos/${p.id}`} className="font-semibold text-primary">
                  Ver
                </Link>
                <Link href={`/dashboard/productos/${p.id}/editar`} className="ml-3 font-semibold text-primary">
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
