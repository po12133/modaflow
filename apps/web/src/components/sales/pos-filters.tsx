import { LoaderCircle, Search } from "lucide-react";
import { Input } from "@modaflow/ui/components/ui/input";
import { cn } from "@modaflow/ui/lib/utils";
import type { Category } from "@/types";
import type { PosFilters as Filters } from "@/types/pos";

interface Props {
  filters: Filters;
  onChange: <K extends keyof Filters>(key: K, value: Filters[K]) => void;
  categories: Category[];
  loading: boolean;
}

export function PosFilters({ filters, onChange, categories, loading }: Props) {
  const chips = [{ id: null as string | null, name: "Todo" }, ...categories.map((c) => ({ id: c.id as string | null, name: c.name }))];
  return (
    <>
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input
          type="search"
          value={filters.search}
          onChange={(e) => onChange("search", e.target.value)}
          placeholder="Buscar prenda, código, color, talla…"
          aria-label="Buscar prendas"
          enterKeyHint="search"
          className="h-12 rounded-2xl bg-card pl-10 text-base"
        />
        {loading && <LoaderCircle className="absolute top-1/2 right-3 size-5 -translate-y-1/2 animate-spin text-muted-foreground" aria-label="Buscando" />}
      </div>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-wrap lg:px-0" role="group" aria-label="Categorías">
        {chips.map((c) => (
          <button
            key={c.id ?? "all"}
            type="button"
            onClick={() => onChange("categoryId", c.id)}
            aria-pressed={filters.categoryId === c.id}
            className={cn(
              "h-9 shrink-0 rounded-full border px-3.5 text-sm font-semibold",
              filters.categoryId === c.id ? "border-foreground bg-foreground text-white" : "bg-card text-ink-2",
            )}
          >
            {c.name}
          </button>
        ))}
      </div>
      <label className="flex items-center gap-2 text-sm text-muted-foreground">
        <input type="checkbox" checked={filters.showOut} onChange={(e) => onChange("showOut", e.target.checked)} className="size-4 accent-primary" />
        Mostrar agotados
      </label>
    </>
  );
}
