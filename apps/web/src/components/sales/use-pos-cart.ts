"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { addedMessage, addVariant, computeCart, patchLine, withAvailability, withoutLine } from "@/lib/pos-cart";
import { readPosDraft, writePosDraft } from "@/services/pos-draft-storage";
import type { Discount, PosProduct, Variant } from "@/types";
import type { PosCartLine } from "@/types/pos";

export function usePosCart() {
  const [cart, setCart] = useState<PosCartLine[]>([]);
  const [general, setGeneral] = useState<Discount | null>(null);
  const [restored, setRestored] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const saved = readPosDraft();
    // sessionStorage only exists in the browser, so the draft is restored after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved) setCart(saved.cart);
    if (saved) setGeneral(saved.general);
    setRestored(true);
  }, []);

  useEffect(() => {
    if (restored) writePosDraft({ cart, general });
  }, [cart, general, restored]);

  function notify(message: string) {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 1800);
  }

  function add(product: PosProduct, variant: Variant) {
    if (variant.stock <= 0) return;
    const outcome = addVariant(cart, product, variant);
    if (!outcome.added) return notify(`No hay más stock de ${product.name}`);
    setCart(outcome.cart);
    notify(addedMessage(product, variant));
  }

  const { totals, errors } = useMemo(() => computeCart(cart, general), [cart, general]);

  return {
    cart,
    general,
    setGeneral,
    totals,
    errors,
    toast,
    add,
    update: (variantId: string, patch: Partial<PosCartLine>) => setCart((c) => patchLine(c, variantId, patch)),
    remove: (variantId: string) => setCart((c) => withoutLine(c, variantId)),
    setAvailability: (variantId: string, available: number) => setCart((c) => withAvailability(c, variantId, available)),
    clear: () => {
      setCart([]);
      setGeneral(null);
      writePosDraft({ cart: [], general: null });
    },
  };
}
