import type { SelectionDraft } from "@/types/product-selection";

const STORAGE_KEY = "mf_inventory_selection_v1";

export function readSelection(): SelectionDraft | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null") as Partial<SelectionDraft> | null;
    return saved?.active ? { active: true, items: Array.isArray(saved.items) ? saved.items : [] } : null;
  } catch {
    return null;
  }
}

export function writeSelection(draft: SelectionDraft): void {
  try {
    if (draft.active) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    else sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    return;
  }
}
