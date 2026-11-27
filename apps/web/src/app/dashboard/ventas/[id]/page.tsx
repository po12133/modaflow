import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FileText } from "lucide-react";
import { Button } from "@modaflow/ui/components/ui/button";
import { formatDateTime } from "@modaflow/ui/lib/format";
import { Breadcrumbs } from "@/components/dashboard/breadcrumbs";
import { CancelSaleDialog } from "@/components/sales/cancel-sale-dialog";
import { SaleItemsCard } from "@/components/sales/sale-items-card";
import { SaleCancellationNotice, SaleMovements } from "@/components/sales/sale-movements";
import { SaleStatusBadge } from "@/components/sales/sale-status-badge";
import { getDashboardContext } from "@/lib/dal";
import { getSale } from "@/services/sales";

export const metadata: Metadata = { title: "Detalle de venta" };

export const instant = false;

export default async function SaleDetailPage({ params }: PageProps<"/dashboard/ventas/[id]">) {
  const { id } = await params;
  const [{ me, subscription }, sale] = await Promise.all([getDashboardContext(), getSale(id)]);
  if (!sale) notFound();
  const canCancel = me.membership.role === "OWNER" && subscription.isOperational && sale.status === "COMPLETED";

  return (
    <div className="grid gap-5">
      <Breadcrumbs items={[{ label: "Ventas", href: "/dashboard/ventas" }, { label: `Venta ${sale.number}` }]} />
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Venta {sale.number}</h1>
          <p className="text-sm text-muted-foreground">
            {formatDateTime(sale.createdAt)} · {sale.seller.name}
          </p>
        </div>
        <SaleStatusBadge status={sale.status} className="text-sm" />
      </header>
      {sale.cancellation && <SaleCancellationNotice cancellation={sale.cancellation} />}
      <SaleItemsCard sale={sale} />
      <div className="flex flex-wrap gap-2">
        <Button asChild size="lg" className="h-11">
          <Link href={`/dashboard/ventas/${sale.id}/boleta`}>
            <FileText aria-hidden="true" /> Ver boleta
          </Link>
        </Button>
        {canCancel && <CancelSaleDialog saleId={sale.id} number={sale.number} units={sale.unitCount} />}
      </div>
      <SaleMovements movements={sale.movements} />
    </div>
  );
}
