import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/common";
import { PaymentHistory } from "@/components/subscription/payment-history";
import { getPaymentRequests, getSubscriptionPeriods } from "@/services/billing";

export const metadata: Metadata = { title: "Historial de pagos" };

export const instant = false;

export default async function PaymentsPage() {
  const [payments, periods] = await Promise.all([getPaymentRequests(), getSubscriptionPeriods()]);
  return (
    <div className="grid min-w-0 gap-6 *:min-w-0">
      <PageHeader title="Historial de pagos" description="Tus pagos del plan y los periodos de tu suscripción." />
      <PaymentHistory payments={payments} periods={periods} />
    </div>
  );
}
