import Link from "next/link";
import { formatNumber } from "@modaflow/ui/lib/format";
import { rate, rateText } from "@modaflow/ui/lib/analytics";
import type { CatalogReport } from "@/types/reports";

export function CatalogProducts({ items }: { items: CatalogReport["products"] }) {
  return (
    <section aria-labelledby="catalog-products" className="grid gap-3 rounded-2xl border bg-card p-4 shadow-sm">
      <h2 id="catalog-products" className="font-extrabold">
        Prendas más vistas
      </h2>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">Todavía nadie vio prendas en este periodo.</p>
      ) : (
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead>
              <tr className="border-b text-left text-xs font-bold text-muted-foreground uppercase">
                <th className="py-2 pr-3">Prenda</th>
                <th className="px-2 py-2 text-right">Vistas</th>
                <th className="px-2 py-2 text-right">Al carrito</th>
                <th className="px-2 py-2 text-right">WhatsApp</th>
                <th className="py-2 pl-2 text-right">Interés</th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr key={p.id} className="border-b last:border-0">
                  <td className="py-2 pr-3">
                    <Link href={`/dashboard/productos/${p.id}`} className="font-semibold text-primary">
                      {p.name}
                    </Link>
                  </td>
                  <td className="px-2 py-2 text-right font-bold">{formatNumber(p.views)}</td>
                  <td className="px-2 py-2 text-right">{formatNumber(p.addToCart)}</td>
                  <td className="px-2 py-2 text-right">{formatNumber(p.whatsapp)}</td>
                  <td className="py-2 pl-2 text-right text-muted-foreground">{rateText(rate(p.addToCart + p.whatsapp, p.views))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-xs text-muted-foreground">&quot;Interés&quot; es qué parte de las vistas terminó en carrito o en un clic a WhatsApp.</p>
    </section>
  );
}
