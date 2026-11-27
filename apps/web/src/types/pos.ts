import type { Discount } from "./sales";

export interface PosCartLine {
  variantId: string;
  productId: string;
  name: string;
  sku: string;
  size: string | null;
  color: string | null;
  thumbUrl: string | null;
  unitPrice: string;
  available: number;
  quantity: number;
  discount: Discount | null;
}

export interface PosDraft {
  cart: PosCartLine[];
  general: Discount | null;
}

export interface PosFilters {
  search: string;
  categoryId: string | null;
  showOut: boolean;
}
