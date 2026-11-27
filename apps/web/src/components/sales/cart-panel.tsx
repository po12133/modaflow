"use client";

import { ShoppingCart } from "lucide-react";
import { useState } from "react";
import { formatMoney } from "@modaflow/ui/lib/format";
import { fromCents, type SaleTotals } from "@/lib/sale-math";
import type { Discount } from "@/types";
import type { PosCartLine } from "@/types/pos";
import { CartLineItem } from "./cart-line-item";
import { DiscountEditor } from "./discount-editor";

interface Props {
  cart: PosCartLine[];
  general: Discount | null;
  onGeneralChange: (d: Discount | null) => void;
  totals: SaleTotals | null;
  errors: Record<string, string>;
  onUpdate: (variantId: string, patch: Partial<PosCartLine>) => void;
  onRemove: (variantId: string) => void;
  onCheckout: () => void;
}

const money = (cents: number | undefined) => (cents === undefined ? "—" : formatMoney(fromCents(cents)));

export function CartPanel({ cart, general, onGeneralChange, totals, errors, onUpdate, onRemove, onCheckout }: Props) {
  const [openDiscount, setOpenDiscount] = useState<string | null>(null);

  if (cart.length === 0) {
    return (
      <div className="grid place-items-center gap-2 py-8 text-center text-sm text-muted-foreground">
        <ShoppingCart className="size-8" aria-hidden="true" />
        Toca una prenda para agregarla a la venta.
      </div>
    );
  }

  const discounts = totals ? totals.itemsDiscountCents + totals.discountCents : 0;
  return (
    <div className="grid gap-3">
      <ul className="grid gap-2">
        {cart.map((line, i) => (
          <CartLineItem
            key={line.variantId}
            line={line}
            result={totals?.lines[i]}
            discountError={errors[`items.${i}.discount`]}
            discountOpen={openDiscount === line.variantId}
            onToggleDiscount={() => setOpenDiscount(openDiscount === line.variantId ? null : line.variantId)}
            onUpdate={(patch) => onUpdate(line.variantId, patch)}
            onRemove={() => onRemove(line.variantId)}
          />
        ))}
      </ul>
      <div className="grid gap-1.5 rounded-xl bg-muted/60 p-3">
        <p className="text-sm font-semibold text-ink-2">Descuento general</p>
        <DiscountEditor label="Descuento general" value={general} onChange={onGeneralChange} error={errors["discount"]} />
      </div>
      <dl className="grid gap-1 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Subtotal</dt>
          <dd>{money(totals?.subtotalCents)}</dd>
        </div>
        {discounts > 0 && (
          <div className="flex justify-between text-success-foreground">
            <dt>Descuentos</dt>
            <dd>- {money(discounts)}</dd>
          </div>
        )}
        <div className="flex justify-between border-t pt-1.5 text-lg font-extrabold">
          <dt>Total</dt>
          <dd>{money(totals?.totalCents)}</dd>
        </div>
      </dl>
      <button
        type="button"
        onClick={onCheckout}
        disabled={Object.keys(errors).length > 0 || !totals}
        className="h-14 rounded-2xl bg-primary text-base font-extrabold text-white shadow-lg disabled:opacity-50"
      >
        Finalizar venta
      </button>
    </div>
  );
}
