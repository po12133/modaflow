import { LoaderCircle, Search } from "lucide-react";
import { Input } from "@modaflow/ui/components/ui/input";
import { ChoiceSelect } from "@modaflow/ui/components/choice-select";
import type { Category } from "@/types";
import type { PosFilters as Filters } from "@/types/pos";

interface Props {
  filters: Filters;
  onChange: <K extends keyof Filters>(key: K, value: Filters[K]) => void;
  categories: Category[];
  loading: boolean;
}

export function PosFilters({ filters, onChange, categories, loading }: Props) {
  const options = [["", "Todas las categorías"] as const, ...categories.map((c) => [c.id, c.name] as const)];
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
      <ChoiceSelect label="Categoría" value={filters.categoryId ?? ""} options={options} onChange={(value) => onChange("categoryId", value || null)} />
      <label className="flex items-center gap-2 text-sm text-muted-foreground">
        <input type="checkbox" checked={filters.showOut} onChange={(e) => onChange("showOut", e.target.checked)} className="size-4 accent-primary" />
        Mostrar agotados
      </label>
    </>
  );
}
