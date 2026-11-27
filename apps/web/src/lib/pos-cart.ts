import type { Discount, PosProduct, Variant } from "@/types";
import type { PosCartLine } from "@/types/pos";
import { computeSale, SaleRuleError, type SaleTotals, toCents } from "./sale-math";

export type AddOutcome = { cart: PosCartLine[]; added: boolean };

const cleanDiscount = (d: Discount | null) => (d && d.value.trim() ? { type: d.type, value: d.value.trim() } : null);

export function computeCart(lines: PosCartLine[], general: Discount | null): { totals: SaleTotals | null; errors: Record<string, string> } {
  if (lines.length === 0) return { totals: null, errors: {} };
  try {
    const totals = computeSale(
      lines.map((l) => ({ unitPriceCents: toCents(l.unitPrice), quantity: l.quantity, discount: cleanDiscount(l.discount) })),
      cleanDiscount(general),
    );
    return { totals, errors: {} };
  } catch (error) {
    if (error instanceof SaleRuleError) return { totals: null, errors: { [error.field]: error.message } };
    throw error;
  }
}

export function lineFor(product: PosProduct, variant: Variant): PosCartLine {
  return {
    variantId: variant.id,
    productId: product.id,
    name: product.name,
    sku: variant.sku,
    size: variant.size,
    color: variant.color,
    thumbUrl: product.image?.thumbUrl ?? null,
    unitPrice: product.salePrice,
    available: variant.stock,
    quantity: 1,
    discount: null,
  };
}

export function addVariant(cart: PosCartLine[], product: PosProduct, variant: Variant): AddOutcome {
  const existing = cart.find((l) => l.variantId === variant.id);
  if (!existing) return { cart: [...cart, lineFor(product, variant)], added: true };
  if (existing.quantity >= existing.available) return { cart, added: false };
  return { cart: cart.map((l) => (l.variantId === variant.id ? { ...l, quantity: l.quantity + 1 } : l)), added: true };
}

export function withAvailability(cart: PosCartLine[], variantId: string, available: number): PosCartLine[] {
  return cart.map((l) => (l.variantId === variantId ? { ...l, available, quantity: Math.min(l.quantity, Math.max(available, 1)) } : l));
}

export function patchLine(cart: PosCartLine[], variantId: string, patch: Partial<PosCartLine>): PosCartLine[] {
  return cart.map((l) => (l.variantId === variantId ? { ...l, ...patch } : l));
}

export function withoutLine(cart: PosCartLine[], variantId: string): PosCartLine[] {
  return cart.filter((l) => l.variantId !== variantId);
}

export function unitsOf(cart: PosCartLine[], productId?: string): number {
  return cart.filter((l) => productId === undefined || l.productId === productId).reduce((sum, l) => sum + l.quantity, 0);
}

export function discountLabel(d: Discount): string {
  return `Desc. ${d.type === "PERCENT" ? `${d.value}%` : `Bs ${d.value}`}`;
}

export function addedMessage(product: PosProduct, variant: Variant): string {
  return `Agregado: ${product.name}${variant.size ? ` (${variant.size})` : ""}`;
}
