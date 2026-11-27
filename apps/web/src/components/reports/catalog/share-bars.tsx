import { formatNumber } from "@modaflow/ui/lib/format";
import type { Share } from "@/lib/catalog-analytics";

export function ShareBars({ title, items, empty }: { title: string; items: Share[]; empty: string }) {
  return (
    <section aria-label={title} className="grid content-start gap-3 rounded-2xl border bg-card p-4 shadow-sm">
      <h2 className="font-extrabold">{title}</h2>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="grid gap-2.5">
          {items.map((s) => (
            <li key={s.key} className="grid gap-1 text-sm">
              <span className="flex justify-between gap-2">
                <span className="font-semibold">{s.label}</span>
                <span className="text-muted-foreground">
                  {formatNumber(s.value)} · {s.percent} %
                </span>
              </span>
              <span className="h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                <span className="block h-full rounded-full bg-primary" style={{ width: `${Math.max(s.percent, 2)}%` }} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
