import type { Metadata } from "next";
import { FilterBar, FilterField, filterField } from "@/components/filter-bar";
import { SubscriptionsTable } from "@/components/subscriptions/subscriptions-table";
import { Pagination } from "@modaflow/ui/components/pagination";
import { STATUS_LABELS } from "@modaflow/ui/lib/format";
import { searchParam as one } from "@modaflow/ui/lib/search-params";
import { getAdminPlans, getAdminSubscriptions } from "@/services/admin";

export const metadata: Metadata = { title: "Suscripciones" };

export const instant = false;

export default async function SubscriptionsPage({ searchParams }: PageProps<"/suscripciones">) {
  const sp = await searchParams;
  const f = { status: one(sp.status), plan: one(sp.plan), search: one(sp.search) };
  const [data, plans] = await Promise.all([getAdminSubscriptions({ ...f, page: Number(one(sp.page)) || 1 }), getAdminPlans()]);
  return (
    <div className="grid gap-4">
      <h1 className="text-2xl font-extrabold tracking-tight">Suscripciones</h1>
      <FilterBar>
        <FilterField label="Negocio" wide>
          <input name="search" defaultValue={f.search} className={filterField} />
        </FilterField>
        <FilterField label="Estado">
          <select name="status" defaultValue={f.status ?? ""} className={filterField}>
            <option value="">Todos</option>
            {Object.entries(STATUS_LABELS).map(([k, l]) => (
              <option key={k} value={k}>
                {l}
              </option>
            ))}
          </select>
        </FilterField>
        <FilterField label="Plan">
          <select name="plan" defaultValue={f.plan ?? ""} className={filterField}>
            <option value="">Todos</option>
            {plans.map((p) => (
              <option key={p.code} value={p.code}>
                {p.name}
              </option>
            ))}
          </select>
        </FilterField>
      </FilterBar>
      <SubscriptionsTable items={data.items} />
      <Pagination basePath="/suscripciones" params={f} page={data.page} totalPages={data.totalPages} total={data.total} noun="suscripciones" />
    </div>
  );
}
