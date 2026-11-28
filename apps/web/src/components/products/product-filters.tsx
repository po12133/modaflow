"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { Input } from "@modaflow/ui/components/ui/input";
import { cn } from "@modaflow/ui/lib/utils";
import type { Category, FilterOptions } from "@/types";

export interface FilterValues {
  search?: string;
  categoryId?: string;
  color?: string;
  size?: string;
  brand?: string;
  availability?: string;
  sort?: string;
}

const FILTERS = ["categoryId", "color", "size", "brand", "availability"] as const;
const selectClass = "h-11 w-full min-w-0 rounded-xl border border-input bg-card px-2.5 text-base md:h-10 md:text-sm";
const SORTS = [
  ["newest", "Más recientes"],
  ["oldest", "Más antiguos"],
  ["price_asc", "Precio: menor a mayor"],
  ["price_desc", "Precio: mayor a menor"],
  ["name", "Nombre (A-Z)"],
] as const;

interface Props {
  values: FilterValues;
  categories?: Category[];
  options?: FilterOptions;
  showSort?: boolean;
}

function OptionSelect({
  label,
  all,
  value,
  options,
  onChange,
}: {
  label: string;
  all: string;
  value?: string;
  options: string[];
  onChange: (v?: string) => void;
}) {
  if (options.length === 0 && !value) return null;
  const list = value && !options.includes(value) ? [value, ...options] : options;
  return (
    <select aria-label={label} className={selectClass} value={value ?? ""} onChange={(e) => onChange(e.target.value || undefined)}>
      <option value="">{all}</option>
      {list.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}

/** Search + filters kept in the URL (server-side filtering and pagination). */
export function ProductFilters({ values, categories, options, showSort = true }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const [search, setSearch] = useState(values.search ?? "");
  const activeFilters = FILTERS.filter((k) => values[k]).length;
  const [open, setOpen] = useState(activeFilters > 0);
  const first = useRef(true);

  function apply(patch: Partial<FilterValues>) {
    const next = { ...values, ...patch };
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(next)) if (v) qs.set(k, v);
    startTransition(() => router.replace(qs.toString() ? `${pathname}?${qs}` : pathname));
  }

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const t = setTimeout(() => apply({ search: search.trim() || undefined }), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only react to the search text
  }, [search]);

  return (
    <div className="mb-4 grid gap-2" aria-busy={pending}>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, código, marca o etiqueta"
            aria-label="Buscar productos"
            className="h-11 rounded-xl bg-card pl-9 text-base md:text-sm"
            enterKeyHint="search"
          />
        </div>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="product-filters"
          className={cn("relative grid h-11 w-12 place-items-center rounded-xl border bg-card", open && "border-primary text-primary")}
          aria-label="Filtros"
        >
          <SlidersHorizontal className="size-5" aria-hidden="true" />
          {activeFilters > 0 && (
            <span className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-pink text-[0.65rem] font-bold text-white">
              {activeFilters}
            </span>
          )}
        </button>
      </div>

      {open && (
        <div id="product-filters" className="grid grid-cols-2 gap-2 rounded-xl border bg-card p-3 sm:grid-cols-3 lg:grid-cols-4">
          {categories && (
            <OptionSelect
              label="Categoría"
              all="Todas las categorías"
              value={categories.find((c) => c.id === values.categoryId)?.name}
              options={categories.map((c) => c.name)}
              onChange={(name) => apply({ categoryId: categories.find((c) => c.name === name)?.id })}
            />
          )}
          <select
            aria-label="Disponibilidad"
            className={selectClass}
            value={values.availability ?? ""}
            onChange={(e) => apply({ availability: e.target.value || undefined })}
          >
            <option value="">Todo el stock</option>
            <option value="in_stock">Con stock</option>
            <option value="low_stock">Stock bajo</option>
            <option value="out_of_stock">Sin stock</option>
          </select>
          {options && (
            <>
              <OptionSelect label="Color" all="Todos los colores" value={values.color} options={options.colors} onChange={(color) => apply({ color })} />
              <OptionSelect label="Talla" all="Todas las tallas" value={values.size} options={options.sizes} onChange={(size) => apply({ size })} />
              <OptionSelect label="Marca" all="Todas las marcas" value={values.brand} options={options.brands} onChange={(brand) => apply({ brand })} />
            </>
          )}
          {showSort && (
            <select
              aria-label="Ordenar"
              className={selectClass}
              value={values.sort ?? "newest"}
              onChange={(e) => apply({ sort: e.target.value === "newest" ? undefined : e.target.value })}
            >
              {SORTS.map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          )}
          {activeFilters > 0 && (
            <button
              type="button"
              onClick={() => apply({ categoryId: undefined, color: undefined, size: undefined, brand: undefined, availability: undefined })}
              className="col-span-2 inline-flex h-10 items-center justify-center gap-1 rounded-xl text-sm font-semibold text-primary sm:col-span-1"
            >
              <X className="size-4" aria-hidden="true" /> Quitar filtros
            </button>
          )}
        </div>
      )}
    </div>
  );
}
