"use client";

import { useEffect, useMemo, useState } from "react";
import { togglePage, toggleSelected } from "@/lib/product-share";
import { readSelection, writeSelection } from "@/services/selection-storage";
import type { SelectedProduct, Selection, SelectionDraft } from "@/types/product-selection";

const EMPTY: SelectionDraft = { active: false, items: [] };

/** Selected products survive page changes (kept in sessionStorage until sharing or canceling). */
export function useProductSelection() {
  const [draft, setDraft] = useState<SelectionDraft>(EMPTY);
  const [restored, setRestored] = useState(false);

  useEffect(() => {
    const saved = readSelection();
    // sessionStorage only exists in the browser, so the selection is restored after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved) setDraft(saved);
    setRestored(true);
  }, []);

  useEffect(() => {
    if (restored) writeSelection(draft);
  }, [draft, restored]);

  const ids = useMemo(() => new Set(draft.items.map((i) => i.id)), [draft.items]);
  const selection: Selection = { active: draft.active, ids, toggle: (p) => setDraft((d) => ({ ...d, items: toggleSelected(d.items, p) })) };

  return {
    selection,
    items: draft.items,
    start: () => setDraft({ active: true, items: [] }),
    stop: () => setDraft(EMPTY),
    clear: () => setDraft((d) => ({ ...d, items: [] })),
    togglePage: (page: SelectedProduct[]) => setDraft((d) => ({ ...d, items: togglePage(d.items, page) })),
  };
}
