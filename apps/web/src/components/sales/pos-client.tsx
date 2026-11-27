"use client";

import { PackageX, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@modaflow/ui/components/ui/dialog";
import { formatMoney } from "@modaflow/ui/lib/format";
import { unitsOf } from "@/lib/pos-cart";
import { fromCents } from "@/lib/sale-math";
import type { Category, PosProduct } from "@/types";
import { CartPanel } from "./cart-panel";
import { CheckoutDialog } from "./checkout-dialog";
import { PosFilters } from "./pos-filters";
import { PosProductCard } from "./pos-product-card";
import { usePosCart } from "./use-pos-cart";
import { usePosSearch } from "./use-pos-search";
import { VariantPickerDialog } from "./variant-picker-dialog";

interface Props {
  categories: Category[];
  initial: PosProduct[];
  storeName: string;
}

export function PosClient({ categories, initial, storeName }: Props) {
  const search = usePosSearch(initial);
  const sale = usePosCart();
  const [picker, setPicker] = useState<PosProduct | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  function onProductTap(product: PosProduct) {
    if (!product.variants.some((v) => v.stock > 0)) return;
    if (product.variants.length === 1) sale.add(product, product.variants[0]!);
    else setPicker(product);
  }

  function onStockChanged(variantId: string, available: number) {
    sale.setAvailability(variantId, available);
    search.reload();
  }

  const filtered = search.filters.search || search.filters.categoryId;
  const cartPanel = (
    <CartPanel
      cart={sale.cart}
      general={sale.general}
      onGeneralChange={sale.setGeneral}
      totals={sale.totals}
      errors={sale.errors}
      onUpdate={sale.update}
      onRemove={sale.remove}
      onCheckout={() => {
        setCartOpen(false);
        setCheckoutOpen(true);
      }}
    />
  );

  return (
    <div className="grid gap-4 pb-24 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:pb-0">
      <section aria-label="Prendas" className="grid min-w-0 content-start gap-3">
        <PosFilters filters={search.filters} onChange={search.setFilter} categories={categories} loading={search.loading} />
        {search.error && (
          <p role="alert" className="rounded-xl bg-destructive/5 px-3 py-2 text-sm font-semibold text-destructive">
            {search.error}
          </p>
        )}
        {search.products.length === 0 ? (
          <div className="grid place-items-center rounded-2xl border border-dashed bg-card px-6 py-12 text-center text-sm text-muted-foreground">
            <PackageX className="mb-2 size-8" aria-hidden="true" />
            {filtered ? "No hay prendas que coincidan." : "No hay prendas con stock para vender."}
          </div>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4" aria-busy={search.loading}>
            {search.products.map((p) => (
              <li key={p.id}>
                <PosProductCard product={p} inCart={unitsOf(sale.cart, p.id)} onTap={() => onProductTap(p)} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <aside aria-label="Venta actual" className="sticky top-20 hidden rounded-2xl border bg-card p-4 shadow-sm lg:block">
        {cartPanel}
      </aside>

      <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 px-3 pb-2 lg:hidden">
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="flex h-14 w-full items-center justify-between rounded-2xl bg-brand-gradient px-4 font-bold text-white shadow-[0_12px_28px_-10px_rgba(176,76,240,0.8)]"
        >
          <span className="flex items-center gap-2">
            <ShoppingCart className="size-5" aria-hidden="true" />
            Ver venta ({unitsOf(sale.cart)})
          </span>
          <span className="text-lg">{sale.totals ? formatMoney(fromCents(sale.totals.totalCents)) : "Bs 0"}</span>
        </button>
      </div>

      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-20 z-50 flex justify-center px-4">
        {sale.toast && <p className="rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-white shadow-lg">{sale.toast}</p>}
      </div>

      <Dialog open={cartOpen} onOpenChange={setCartOpen}>
        <DialogContent className="top-auto bottom-0 left-0 max-h-[90dvh] w-full max-w-full translate-x-0 translate-y-0 overflow-y-auto rounded-b-none sm:max-w-full lg:hidden">
          <DialogHeader>
            <DialogTitle>Venta actual</DialogTitle>
            <DialogDescription className="sr-only">Prendas, descuentos y total de la venta.</DialogDescription>
          </DialogHeader>
          {cartPanel}
        </DialogContent>
      </Dialog>

      <VariantPickerDialog product={picker} cart={sale.cart} onPick={sale.add} onClose={() => setPicker(null)} />

      {checkoutOpen && (
        <CheckoutDialog
          open={checkoutOpen}
          onOpenChange={setCheckoutOpen}
          cart={sale.cart}
          general={sale.general}
          storeName={storeName}
          onSold={sale.clear}
          onStockChanged={onStockChanged}
        />
      )}
    </div>
  );
}
