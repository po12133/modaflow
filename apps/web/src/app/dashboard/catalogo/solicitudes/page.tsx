import type { Metadata } from "next";
import { RequestList } from "@/components/catalog-admin/request-list";
import { PageHeader } from "@/components/dashboard/common";
import { Pagination } from "@modaflow/ui/components/pagination";
import { REQUEST_STATUS_LABELS } from "@/config/catalog";
import { searchParam as one } from "@modaflow/ui/lib/search-params";
import { LinkSelect } from "@modaflow/ui/components/choice-select";
import { getOrderRequests } from "@/services/catalog";
import { Breadcrumbs } from "@/components/dashboard/breadcrumbs";

export const metadata: Metadata = { title: "Solicitudes del catálogo" };

export const instant = false;

export default async function RequestsPage({ searchParams }: PageProps<"/dashboard/catalogo/solicitudes">) {
  const sp = await searchParams;
  const status = one(sp.status);
  const page = Math.max(1, Number(one(sp.page)) || 1);
  const data = await getOrderRequests({ status, page });
  const tabs: [string, string][] = [["", "Todas"], ...(Object.entries(REQUEST_STATUS_LABELS) as [string, string][])];
  return (
    <div className="grid gap-4">
      <Breadcrumbs items={[{ label: "Catálogo", href: "/dashboard/catalogo" }, { label: "Solicitudes" }]} />
      <PageHeader
        title="Solicitudes de pedido"
        description="Consultas preparadas desde tu catálogo. No son ventas: regístralas en el punto de venta cuando se concreten."
      />
      <LinkSelect
        label="Estado"
        value={`/dashboard/catalogo/solicitudes${status ? `?status=${status}` : ""}`}
        options={tabs.map(([v, l]) => [`/dashboard/catalogo/solicitudes${v ? `?status=${v}` : ""}`, l] as const)}
        className="sm:max-w-xs"
      />
      <RequestList items={data.items} />
      <Pagination
        basePath="/dashboard/catalogo/solicitudes"
        params={{ status }}
        page={data.page}
        totalPages={data.totalPages}
        total={data.total}
        noun="solicitudes"
      />
    </div>
  );
}
