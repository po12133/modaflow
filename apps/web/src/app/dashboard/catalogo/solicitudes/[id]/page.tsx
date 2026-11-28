import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RequestItems } from "@/components/catalog-admin/request-items";
import { RequestActions } from "@/components/catalog-admin/request-actions";
import { RequestStatusBadge } from "@/components/catalog-admin/request-list";
import { ApiError } from "@/lib/api";
import { formatDateTime } from "@modaflow/ui/lib/format";
import { getOrderRequest } from "@/services/catalog";
import { Breadcrumbs } from "@/components/dashboard/breadcrumbs";

export const metadata: Metadata = { title: "Solicitud del catálogo" };

export const instant = false;

export default async function RequestPage({ params }: PageProps<"/dashboard/catalogo/solicitudes/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const request = await getOrderRequest(id).catch((e: unknown) => {
    if (e instanceof ApiError && e.status === 404) notFound();
    throw e;
  });
  return (
    <div className="grid gap-4">
      <Breadcrumbs
        items={[{ label: "Catálogo", href: "/dashboard/catalogo" }, { label: "Solicitudes", href: "/dashboard/catalogo/solicitudes" }, { label: request.code }]}
      />
      <header className="flex flex-wrap items-center gap-3">
        <h1 className="font-mono text-2xl font-extrabold">{request.code}</h1>
        <RequestStatusBadge status={request.status} />
      </header>
      <p className="text-sm text-muted-foreground">
        Creada el {formatDateTime(request.createdAt)}
        {request.whatsappOpenedAt ? ` · el comprador abrió WhatsApp el ${formatDateTime(request.whatsappOpenedAt)} (no confirma que el mensaje llegó)` : ""}
      </p>
      <RequestItems request={request} />
      <RequestActions id={request.id} status={request.status} />
      <p className="text-xs text-muted-foreground">Cuando la compra se concrete, regístrala desde el punto de venta para descontar el stock.</p>
    </div>
  );
}
