import { formatMoney } from "@modaflow/ui/lib/format";
import { INVENTORY_VIEWS, type InventoryView } from "@/config/products";
import type { ProductListItem } from "@/types";
import type { SelectedProduct } from "@/types/product-selection";

type Shareable = Pick<ProductListItem, "name" | "salePrice" | "sizes" | "slug" | "catalogPublished" | "totalStock">;

export function productLine(p: Shareable, storeUrl: string): string {
  const sizes = p.sizes.length ? ` (${p.sizes.join(", ")})` : "";
  const line = `• ${p.name} — ${formatMoney(p.salePrice)}${sizes}${p.totalStock > 0 ? "" : " · agotado"}`;
  return p.catalogPublished ? `${line}\n  ${storeUrl}/producto/${p.slug}` : line;
}

export function groupShareText(storeName: string, storeUrl: string, products: Shareable[]): string {
  const intro = products.length === 1 ? `Mira esta prenda de ${storeName}:` : `Mira estas ${products.length} prendas de ${storeName}:`;
  return [intro, "", ...products.map((p) => productLine(p, storeUrl)), "", `Catálogo: ${storeUrl}`].join("\n");
}

export function inventoryView(value: string | undefined): InventoryView {
  return INVENTORY_VIEWS.find((v) => v === value) ?? "cards";
}

export function pickSelected(p: SelectedProduct): SelectedProduct {
  return { id: p.id, name: p.name, salePrice: p.salePrice, sizes: p.sizes, slug: p.slug, catalogPublished: p.catalogPublished, totalStock: p.totalStock };
}

export function toggleSelected(items: readonly SelectedProduct[], product: SelectedProduct): SelectedProduct[] {
  return items.some((i) => i.id === product.id) ? items.filter((i) => i.id !== product.id) : [...items, pickSelected(product)];
}

/** Selects every product of the page, or clears them when all were already selected. */
export function togglePage(items: readonly SelectedProduct[], page: readonly SelectedProduct[]): SelectedProduct[] {
  const ids = new Set(items.map((i) => i.id));
  if (allSelected(ids, page)) {
    const pageIds = new Set(page.map((p) => p.id));
    return items.filter((i) => !pageIds.has(i.id));
  }
  return [...items, ...page.filter((p) => !ids.has(p.id)).map(pickSelected)];
}

export function allSelected(ids: ReadonlySet<string>, page: readonly { id: string }[]): boolean {
  return page.length > 0 && page.every((p) => ids.has(p.id));
}
