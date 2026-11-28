import { INVENTORY_VIEW_COOKIE, type InventoryView } from "@/config/products";

export function saveInventoryView(view: InventoryView): void {
  document.cookie = `${INVENTORY_VIEW_COOKIE}=${view}; path=/dashboard; max-age=31536000; samesite=lax`;
}
