import type { PosDraft } from "@/types/pos";

const STORAGE_KEY = "mf_pos_cart_v1";

export function readPosDraft(): PosDraft | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null") as Partial<PosDraft> | null;
    return saved ? { cart: saved.cart ?? [], general: saved.general ?? null } : null;
  } catch {
    return null;
  }
}

export function writePosDraft(draft: PosDraft): void {
  try {
    if (draft.cart.length) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    else sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    return;
  }
}
