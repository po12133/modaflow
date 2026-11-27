import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Receipt as ReceiptIcon } from "lucide-react";
import { Pagination } from "@modaflow/ui/components/pagination";
import { Button } from "@modaflow/ui/components/ui/button";
import { formatMoney } from "@modaflow/ui/lib/format";
import { PageHeader } from "@/components/dashboard/common";
import { SalesCards } from "@/components/sales/sales-cards";
import { SalesFilters, type SalesFilterValues } from "@/components/sales/sales-filters";
import { SalesTable } from "@/components/sales/sales-table";
import { SALES_FILTER_KEYS, SALES_FILTER_MAX_LENGTH } from "@/config/filters";
import { pickParams } from "@/lib/query";
import { getSales } from "@/services/sales";

export const metadata: Metadata = { title: "Ventas" };

export const instant = false;

export default async function SalesPage({ searchParams }: PageProps<"/dashboard/ventas">) {
  const params = pickParams(await searchParams, SALES_FILTER_KEYS, SALES_FILTER_MAX_LENGTH);
  const list = await getSales(params);
  const { count, total } = list.summary;

  return (
    <div className="grid gap-1">
      <PageHeader
        title="Ventas"
        description={`${count} ${count === 1 ? "venta efectiva" : "ventas efectivas"} · ${formatMoney(total)} (sin anuladas)`}
        action={
          <Button asChild size="lg" className="h-11 bg-brand-gradient font-bold">
            <Link href="/dashboard/ventas/nueva">
              <Plus aria-hidden="true" /> Nueva venta
            </Link>
          </Button>
        }
      />
      <SalesFilters values={params as SalesFilterValues} />
      {list.items.length === 0 ? (
        <div className="grid place-items-center gap-2 rounded-2xl border border-dashed bg-card px-6 py-12 text-center text-sm text-muted-foreground">
          <ReceiptIcon className="size-8" aria-hidden="true" />
          No hay ventas para mostrar.
        </div>
      ) : (
        <>
          <SalesCards items={list.items} />
          <SalesTable items={list.items} />
          <Pagination basePath="/dashboard/ventas" params={params} page={list.page} totalPages={list.totalPages} total={list.total} noun="ventas" />
        </>
      )}
    </div>
  );
}
