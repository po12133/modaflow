"use client";

import { CheckSquare, LayoutGrid, List } from "lucide-react";
import { useState } from "react";
import { cn } from "@modaflow/ui/lib/utils";
import type { InventoryView } from "@/config/products";
import { allSelected } from "@/lib/product-share";
import { saveInventoryView } from "@/services/inventory-view";
import type { ProductListItem } from "@/types";
import { ProductCards } from "./product-cards";
import { ProductTable } from "./product-table";
import { ShareSelectionBar } from "./share-selection-bar";
import { useProductSelection } from "./use-product-selection";

const VIEWS = [
  ["cards", "Tarjetas", LayoutGrid],
  ["list", "Lista", List],
] as const;

interface Props {
  items: ProductListItem[];
  initialView: InventoryView;
  store: { name: string; slug: string };
}

export function InventoryResults({ items, initialView, store }: Props) {
  const [view, setView] = useState(initialView);
  const picked = useProductSelection();
  const { selection } = picked;
  const pageSelected = allSelected(selection.ids, items);

  function changeView(next: InventoryView) {
    setView(next);
    saveInventoryView(next);
  }

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div role="radiogroup" aria-label="Vista" className="inline-flex rounded-xl bg-muted p-1">
          {VIEWS.map(([value, label, Icon]) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={view === value}
              onClick={() => changeView(value)}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-bold",
                view === value ? "bg-white text-primary shadow-sm" : "text-ink-2",
              )}
            >
              <Icon className="size-4" aria-hidden="true" /> {label}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          {selection.active && (
            <button type="button" onClick={() => picked.togglePage(items)} className="h-11 rounded-xl border bg-card px-3 text-sm font-bold text-primary">
              {pageSelected ? "Quitar esta página" : "Seleccionar página"}
            </button>
          )}
          <button
            type="button"
            aria-pressed={selection.active}
            onClick={selection.active ? picked.stop : picked.start}
            className={cn(
              "inline-flex h-11 items-center gap-1.5 rounded-xl border bg-card px-3 text-sm font-bold",
              selection.active && "border-primary text-primary",
            )}
          >
            <CheckSquare className="size-4" aria-hidden="true" /> {selection.active ? "Cancelar" : "Seleccionar"}
          </button>
        </div>
      </div>
      {view === "cards" ? <ProductCards items={items} selection={selection} /> : <ProductTable items={items} selection={selection} />}
      {selection.active && <ShareSelectionBar items={picked.items} store={store} onDone={picked.stop} onClear={picked.clear} />}
    </div>
  );
}
