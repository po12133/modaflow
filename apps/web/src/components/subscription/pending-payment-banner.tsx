import Link from "next/link";
import type { PaymentRequest } from "@modaflow/ui/types/billing";
import { CancelPaymentButton } from "./cancel-payment-button";

export function PendingPaymentBanner({ pending, canCancel }: { pending: PaymentRequest | undefined; canCancel: boolean }) {
  if (!pending) return null;
  const inReview = Boolean(pending.submittedAt);
  return (
    <div className="grid gap-2 rounded-2xl border border-amber/40 bg-[#fff7e6] p-4 text-sm text-[#7a4f00]">
      <Link href={`/dashboard/suscripcion/pago/${pending.id}`} className="font-semibold">
        {inReview
          ? `Tu comprobante para el plan ${pending.toPlan.name} está en revisión. Te avisaremos cuando lo revisemos.`
          : `Tienes un pago pendiente para el plan ${pending.toPlan.name}. Toca para completarlo.`}
      </Link>
      {inReview ? (
        canCancel && (
          <>
            <p className="text-xs">
              Para elegir otro plan primero cancela este pago. Los pagos realizados no se devuelven (ver{" "}
              <Link href="/terminos" className="underline">
                términos y condiciones
              </Link>
              ).
            </p>
            <CancelPaymentButton id={pending.id} />
          </>
        )
      ) : (
        <p className="text-xs">Si eliges otro plan, este pago pendiente se reemplaza.</p>
      )}
    </div>
  );
}
