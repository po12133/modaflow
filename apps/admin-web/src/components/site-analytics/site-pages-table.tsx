import { formatNumber } from "@modaflow/ui/lib/format";
import { SITE_PAGE_LABELS } from "@/config/site-analytics";
import type { SiteAnalytics } from "@/types/site-analytics";

export function SitePagesTable({ pages }: { pages: SiteAnalytics["pages"] }) {
  return (
    <section aria-labelledby="site-pages" className="grid gap-3 rounded-2xl border bg-card p-4 shadow-sm">
      <h2 id="site-pages" className="font-extrabold">
        Páginas
      </h2>
      {pages.length === 0 ? (
        <p className="text-sm text-muted-foreground">Sin visitas en este periodo.</p>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-xs font-bold text-muted-foreground uppercase">
              <th className="py-2">Página</th>
              <th className="py-2 text-right">Visitas</th>
              <th className="py-2 text-right">Visitantes</th>
            </tr>
          </thead>
          <tbody>
            {pages.map((p) => (
              <tr key={p.path} className="border-b last:border-0">
                <td className="py-2">
                  <span className="font-semibold">{SITE_PAGE_LABELS[p.path] ?? p.path}</span>{" "}
                  <span className="font-mono text-xs text-muted-foreground">{p.path}</span>
                </td>
                <td className="py-2 text-right font-bold">{formatNumber(p.visits)}</td>
                <td className="py-2 text-right">{formatNumber(p.visitors)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
