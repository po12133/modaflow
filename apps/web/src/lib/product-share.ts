import { formatMoney } from "@modaflow/ui/lib/format";
import { INVENTORY_VIEWS, type InventoryView } from "@/config/products";
import type { ProductListItem } from "@/types";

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

export function toggleSelection(selected: ReadonlySet<string>, id: string): Set<string> {
  const next = new Set(selected);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
}
