"use client";

import { LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { createSaleAction, previewSaleAction } from "@/actions/sales";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@modaflow/ui/components/ui/dialog";
import { formatMoney } from "@modaflow/ui/lib/format";
import { cashState } from "@/lib/cash";
import { toCents } from "@/lib/sale-math";
import type { Discount, PaymentMethod, SalePreview } from "@/types";
import { CheckoutSummary } from "./checkout-summary";
import { PaymentMethodPicker } from "./payment-method-picker";
import type { PosCartLine } from "@/types/pos";

export function CheckoutDialog({
  open,
  onOpenChange,
  cart,
  general,
  storeName,
  onSold,
  onStockChanged,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cart: PosCartLine[];
  general: Discount | null;
  storeName: string;
  onSold: () => void;
  onStockChanged: (variantId: string, available: number) => void;
}) {
  const router = useRouter();
  const [preview, setPreview] = useState<SalePreview | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [loadingPreview, startPreview] = useTransition();
  const [method, setMethod] = useState<PaymentMethod | null>(null);
  const [received, setReceived] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, startSaving] = useTransition();
  const idempotencyKey = useRef(crypto.randomUUID().replace(/-/g, ""));

  const items = cart.map((l) => ({
    variantId: l.variantId,
    quantity: l.quantity,
    discount: l.discount && l.discount.value.trim() ? l.discount : null,
  }));
  const generalDiscount = general && general.value.trim() ? general : null;

  useEffect(() => {
    startPreview(async () => {
      const result = await previewSaleAction({ items, discount: generalDiscount });
      if (result.ok) setPreview(result.data);
      else setPreviewError(result.message);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- server preview once per opening
  }, []);

  const totalCents = preview ? toCents(preview.total) : 0;
  const cash = cashState(received, totalCents);
  const cashInvalid = method === "CASH" && cash.invalid;
  const canConfirm = Boolean(preview?.canConfirm && method && confirmed && !cashInvalid && !saving);

  function confirm() {
    if (!method || !preview) return;
    setError(null);
    startSaving(async () => {
      const result = await createSaleAction({
        items,
        discount: generalDiscount,
        paymentMethod: method,
        amountReceived: method === "CASH" && received.trim() ? received.trim().replace(",", ".") : undefined,
        paymentConfirmed: true,
        idempotencyKey: idempotencyKey.current,
      });
      if (!result.ok) {
        setError(result.message);
        if (result.code === "INSUFFICIENT_STOCK" && result.variantId && result.available !== undefined) {
          onStockChanged(result.variantId, result.available);
        }
        return;
      }
      onSold();
      onOpenChange(false);
      router.push(`/dashboard/ventas/${result.data.id}/boleta?nueva=1`);
    });
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !saving && onOpenChange(o)}>
      <DialogContent className="top-auto bottom-0 left-0 max-h-[94dvh] w-full max-w-full translate-x-0 translate-y-0 overflow-y-auto rounded-b-none sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-xl">
        <DialogHeader>
          <DialogTitle>Confirmar venta</DialogTitle>
          <DialogDescription>{storeName} · revisa el resumen y el método de pago.</DialogDescription>
        </DialogHeader>

        {loadingPreview && (
          <p className="flex items-center gap-2 py-6 text-sm text-muted-foreground" role="status">
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> Verificando precios y stock…
          </p>
        )}
        {previewError && (
          <p role="alert" className="rounded-xl bg-destructive/5 px-3 py-2 text-sm font-semibold text-destructive">
            {previewError}
          </p>
        )}

        {preview && (
          <div className="grid gap-4">
            <CheckoutSummary preview={preview} />
            <PaymentMethodPicker
              method={method}
              onMethodChange={setMethod}
              totalCents={totalCents}
              received={received}
              onReceivedChange={setReceived}
              cash={cash}
            />
            <label className="flex items-start gap-3 rounded-xl border p-3 text-sm font-semibold">
              <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} className="mt-0.5 size-5 accent-primary" />
              Confirmo que recibí el pago de {formatMoney(preview.total)}.
            </label>

            {error && (
              <p role="alert" className="rounded-xl bg-destructive/5 px-3 py-2 text-sm font-semibold text-destructive">
                {error}
              </p>
            )}

            <button
              type="button"
              onClick={confirm}
              disabled={!canConfirm}
              className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-primary text-base font-extrabold text-white shadow-lg disabled:opacity-50"
            >
              {saving && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
              {saving ? "Registrando venta…" : `Confirmar venta · ${formatMoney(preview.total)}`}
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
