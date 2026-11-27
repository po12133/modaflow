import { describe, expect, it } from "vitest";
import type { PosProduct, Variant } from "@/types";
import { addVariant, computeCart, discountLabel, patchLine, unitsOf, withAvailability, withoutLine } from "./pos-cart";

const variant = (id: string, stock: number, size: string | null = "M"): Variant => ({ id, sku: `SKU-${id}`, size, color: null, stock });

const product = (variants: Variant[]): PosProduct =>
  ({ id: "p1", name: "Blusa", sku: "P-1", salePrice: "100.00", totalStock: 5, color: null, category: null, image: null, variants }) as PosProduct;

describe("POS cart", () => {
  const m = variant("v1", 2);
  const p = product([m]);

  it("adds a variant and increases quantity until the stock runs out", () => {
    const first = addVariant([], p, m);
    expect(first).toMatchObject({ added: true, cart: [{ variantId: "v1", quantity: 1, unitPrice: "100.00" }] });
    const second = addVariant(first.cart, p, m);
    expect(second.cart[0]!.quantity).toBe(2);
    const third = addVariant(second.cart, p, m);
    expect(third).toEqual({ cart: second.cart, added: false });
  });

  it("updates, removes and caps lines when stock changes", () => {
    const { cart } = addVariant(addVariant([], p, m).cart, p, m);
    expect(patchLine(cart, "v1", { quantity: 1 })[0]!.quantity).toBe(1);
    expect(withoutLine(cart, "v1")).toEqual([]);
    expect(withAvailability(cart, "v1", 1)[0]).toMatchObject({ available: 1, quantity: 1 });
    expect(withAvailability(cart, "v1", 0)[0]).toMatchObject({ available: 0, quantity: 1 });
    expect(unitsOf(cart)).toBe(2);
    expect(unitsOf(cart, "other")).toBe(0);
  });

  it("computes totals with discounts and reports invalid discounts by field", () => {
    const { cart } = addVariant(addVariant([], p, m).cart, p, m);
    const discounted = patchLine(cart, "v1", { discount: { type: "PERCENT", value: "10" } });
    const { totals, errors } = computeCart(discounted, { type: "AMOUNT", value: "5" });
    expect(errors).toEqual({});
    expect(totals?.totalCents).toBe(17500);
    const bad = computeCart(patchLine(cart, "v1", { discount: { type: "PERCENT", value: "150" } }), null);
    expect(bad.totals).toBeNull();
    expect(Object.keys(bad.errors)).toEqual(["items.0.discount"]);
    expect(computeCart([], null)).toEqual({ totals: null, errors: {} });
  });

  it("labels discounts", () => {
    expect(discountLabel({ type: "PERCENT", value: "10" })).toBe("Desc. 10%");
    expect(discountLabel({ type: "AMOUNT", value: "5" })).toBe("Desc. Bs 5");
  });
});
