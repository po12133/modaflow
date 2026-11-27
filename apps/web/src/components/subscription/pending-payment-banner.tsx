import Link from "next/link";
import type { PaymentRequest } from "@modaflow/ui/types/billing";

export function PendingPaymentBanner({ pending }: { pending: PaymentRequest | undefined }) {
  if (!pending) return null;
  return (
    <Link
      href={`/dashboard/suscripcion/pago/${pending.id}`}
      className="rounded-2xl border border-amber/40 bg-[#fff7e6] p-4 text-sm font-semibold text-[#7a4f00]"
    >
      {pending.submittedAt
        ? `Tu comprobante para el plan ${pending.toPlan.name} está en revisión.`
        : `Tienes un pago pendiente para el plan ${pending.toPlan.name}. Toca para completarlo.`}
    </Link>
  );
}
