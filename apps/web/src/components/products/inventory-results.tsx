"use client";

import { CheckSquare, LayoutGrid, List } from "lucide-react";
import { useState } from "react";
import { cn } from "@modaflow/ui/lib/utils";
import type { InventoryView } from "@/config/products";
import { toggleSelection } from "@/lib/product-share";
import { saveInventoryView } from "@/services/inventory-view";
import type { ProductListItem } from "@/types";
import { ProductCards } from "./product-cards";
import { ProductTable } from "./product-table";
import { ShareSelectionBar } from "./share-selection-bar";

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
  const [active, setActive] = useState(false);
  const [ids, setIds] = useState<ReadonlySet<string>>(new Set());
  const selection = { active, ids, toggle: (id: string) => setIds((s) => toggleSelection(s, id)) };

  function changeView(next: InventoryView) {
    setView(next);
    saveInventoryView(next);
  }

  function stopSelecting() {
    setActive(false);
    setIds(new Set());
  }

  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between gap-2">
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
        <button
          type="button"
          aria-pressed={active}
          onClick={() => (active ? stopSelecting() : setActive(true))}
          className={cn("inline-flex h-11 items-center gap-1.5 rounded-xl border bg-card px-3 text-sm font-bold", active && "border-primary text-primary")}
        >
          <CheckSquare className="size-4" aria-hidden="true" /> {active ? "Cancelar" : "Seleccionar"}
        </button>
      </div>
      {view === "cards" ? <ProductCards items={items} selection={selection} /> : <ProductTable items={items} selection={selection} />}
      {active && <ShareSelectionBar items={items.filter((p) => ids.has(p.id))} store={store} onDone={stopSelecting} />}
    </div>
  );
}
