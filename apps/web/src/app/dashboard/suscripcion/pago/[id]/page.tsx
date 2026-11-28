import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PaymentStatusBadge } from "@modaflow/ui/components/payment-status-badge";
import { CHARGE_KIND_NOTES } from "@modaflow/ui/config/billing";
import { PaymentInstructions } from "@/components/subscription/payment-instructions";
import { PaymentDiscountSwitch } from "@/components/subscription/payment-discount-switch";
import { PaymentMethodSwitch } from "@/components/subscription/payment-method-switch";
import { ReceiptUploader } from "@/components/subscription/receipt-uploader";
import { ApiError } from "@/lib/api";
import { formatDate, formatDateTime } from "@modaflow/ui/lib/format";
import { getDiscountOptions, getPaymentInfo, getPaymentRequest } from "@/services/billing";
import { Breadcrumbs } from "@/components/dashboard/breadcrumbs";

export const metadata: Metadata = { title: "Pago de suscripción" };

export const instant = false;

export default async function PaymentPage({ params }: PageProps<"/dashboard/suscripcion/pago/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const request = await getPaymentRequest(id).catch((e: unknown) => {
    if (e instanceof ApiError && e.status === 404) notFound();
    throw e;
  });
  const editable = request.status === "PENDING" && !request.submittedAt;
  const [info, options] = await Promise.all([getPaymentInfo({ request: request.id }), editable && request.chargeKind === "FULL" ? getDiscountOptions() : []]);
  const discounts = options.find((o) => o.planCode === request.toPlan.code);

  return (
    <div className="grid max-w-3xl gap-4">
      <Breadcrumbs items={[{ label: "Suscripción", href: "/dashboard/suscripcion" }, { label: `Pago del plan ${request.toPlan.name}` }]} />
      <header className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight">Pago del plan {request.toPlan.name}</h1>
        <PaymentStatusBadge status={request.status} submittedAt={request.submittedAt} />
      </header>
      {CHARGE_KIND_NOTES[request.chargeKind] && (
        <p className="rounded-xl bg-secondary/60 px-3 py-2 text-sm font-semibold">{CHARGE_KIND_NOTES[request.chargeKind]}</p>
      )}
      {request.status === "PENDING" && request.submittedAt && (
        <p role="status" className="rounded-xl bg-[#e7efff] px-3 py-2 text-sm text-[#2357b8]">
          Enviaste el comprobante el {formatDateTime(request.submittedAt)}. Lo estamos revisando; te avisaremos en Notificaciones.
        </p>
      )}
      {request.status === "APPROVED" && request.period && (
        <p role="status" className="rounded-xl bg-success/10 px-3 py-2 text-sm font-semibold text-success-foreground">
          Pago aprobado. Tu plan {request.toPlan.name} está activo hasta el {formatDate(request.period.periodEnd)}.
        </p>
      )}
      {request.status === "REJECTED" && (
        <p className="rounded-xl bg-destructive/5 px-3 py-2 text-sm text-destructive">Pago no aprobado: {request.reviewNote}</p>
      )}
      {editable && <PaymentMethodSwitch id={request.id} current={request.method} methods={info.methods} />}
      {editable && discounts && <PaymentDiscountSwitch request={request} discounts={discounts} />}
      {request.status === "PENDING" && <PaymentInstructions info={info} request={request} />}
      {request.status === "PENDING" && <ReceiptUploader request={request} />}
    </div>
  );
}
