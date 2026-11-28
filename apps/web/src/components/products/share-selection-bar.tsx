"use client";

import { Share2 } from "lucide-react";
import { useState } from "react";
import { groupShareText } from "@/lib/product-share";
import { absoluteUrl, shareContent } from "@/services/web-share";
import type { SelectedProduct } from "@/types/product-selection";

const MESSAGES = { copied: "Copiamos el mensaje: pégalo en WhatsApp o donde quieras.", failed: "No pudimos compartir. Intenta de nuevo." } as const;

interface Props {
  items: SelectedProduct[];
  store: { name: string; slug: string };
  onDone: () => void;
  onClear: () => void;
}

export function ShareSelectionBar({ items, store, onDone, onClear }: Props) {
  const [note, setNote] = useState<string | null>(null);
  const count = items.length;

  async function share() {
    const result = await shareContent({ title: store.name, text: groupShareText(store.name, absoluteUrl(`/${store.slug}`), items) });
    if (result === "shared") return onDone();
    setNote(result === "canceled" ? null : MESSAGES[result]);
  }

  return (
    <div className="fixed inset-x-0 bottom-24 z-40 px-4 lg:bottom-6 lg:pl-[280px]">
      <div className="mx-auto grid max-w-xl gap-1 rounded-2xl border bg-card p-3 shadow-lg">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-bold">
              {count === 0 ? "Toca las prendas a compartir" : `${count} ${count === 1 ? "prenda seleccionada" : "prendas seleccionadas"}`}
            </p>
            {count > 0 && (
              <button type="button" onClick={onClear} className="text-xs font-semibold text-primary">
                Quitar selección
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={share}
            disabled={count === 0}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-bold text-white disabled:opacity-50"
          >
            <Share2 className="size-4" aria-hidden="true" /> Compartir
          </button>
        </div>
        {count > 0 && <p className="text-xs text-muted-foreground">Puedes cambiar de página: lo que ya marcaste se mantiene.</p>}
        {note && (
          <p role="status" className="text-xs text-muted-foreground">
            {note}
          </p>
        )}
      </div>
    </div>
  );
}
