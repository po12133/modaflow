import type { ProductListItem } from "./products";

export type SelectedProduct = Pick<ProductListItem, "id" | "name" | "salePrice" | "sizes" | "slug" | "catalogPublished" | "totalStock">;

export interface SelectionDraft {
  active: boolean;
  items: SelectedProduct[];
}

export interface Selection {
  active: boolean;
  ids: ReadonlySet<string>;
  toggle: (product: SelectedProduct) => void;
}
