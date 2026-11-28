"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createPaymentRequestAction } from "@/actions/subscription";
import type { PaymentRequest, PlanDiscountOptions } from "@modaflow/ui/types/billing";
import { DiscountPicker } from "./discount-picker";

/** Changing the discount of a pending payment replaces it with a new one for the same plan and method. */
export function PaymentDiscountSwitch({ request, discounts }: { request: PaymentRequest; discounts: PlanDiscountOptions }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  if (!request.method) return null;
  const method = request.method;

  function choose(key: string) {
    setError(null);
    start(async () => {
      const res = await createPaymentRequestAction(request.toPlan.code, method, key);
      if (res.ok) router.replace(`/dashboard/suscripcion/pago/${res.data.id}`);
      else setError(res.message);
    });
  }

  return (
    <div className="grid max-w-md gap-1.5">
      <DiscountPicker discounts={discounts} value={request.discountKey} onChange={choose} disabled={pending} />
      {request.hasReceipt && <p className="text-xs text-muted-foreground">Si cambias el descuento tendrás que subir el comprobante otra vez.</p>}
      {error && (
        <p role="alert" className="text-xs font-semibold text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
