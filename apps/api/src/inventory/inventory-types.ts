import type { InventoryMovementType } from '../generated/prisma/enums.js';

export interface MovementInput {
  variantId: string;
  type: Exclude<InventoryMovementType, 'INITIAL' | 'SALE' | 'SALE_CANCEL'>;
  quantity: number;
  reason?: string | null;
  reference?: string | null;
  idempotencyKey: string;
}

/** A variant row locked FOR UPDATE inside the current transaction. */
export interface LockedVariant {
  id: string;
  productId: string;
  stock: number;
  sku: string;
  size: string | null;
  color: string | null;
  productStatus: string;
  productName: string;
  /** Current sale price as a decimal string ("69.50"). */
  salePrice: string;
  purchasePrice: string | null;
  categoryId: string | null;
  categoryName: string | null;
}

export interface StockChange {
  type: InventoryMovementType;
  quantity: number;
  reason?: string | null;
  reference?: string | null;
  idempotencyKey?: string | null;
  saleId?: string | null;
}
