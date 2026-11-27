import type { Metadata } from "next";
import { EmailKindsPanel } from "@/components/emails/email-kinds-panel";
import { EmailLogList } from "@/components/emails/email-log-list";
import { FilterBar, FilterField, filterField } from "@/components/filter-bar";
import { EMAIL_STATUS } from "@/config/emails";
import { Pagination } from "@modaflow/ui/components/pagination";
import { searchParam as one } from "@modaflow/ui/lib/search-params";
import { getMe } from "@/lib/dal";
import { getEmailKinds, getEmailLogs } from "@/services/admin";

export const metadata: Metadata = { title: "Correos" };

export const instant = false;

export default async function EmailsPage({ searchParams }: PageProps<"/correos">) {
  const sp = await searchParams;
  const f = { kind: one(sp.kind), status: one(sp.status), search: one(sp.search) };
  const [kinds, logs, me] = await Promise.all([getEmailKinds(), getEmailLogs({ ...f, page: Number(one(sp.page)) || 1 }), getMe()]);
  const superadmin = me?.role === "SUPERADMIN";
  return (
    <div className="grid gap-4">
      <h1 className="text-2xl font-extrabold tracking-tight">Correos</h1>
      <p className="text-sm text-muted-foreground">
        Activa o desactiva cada tipo de correo y revisa lo que se envió. Los correos con códigos o enlaces de acceso no guardan su contenido ni se reenvían
        desde aquí.
      </p>
      <EmailKindsPanel view={kinds} canEdit={superadmin} />
      <h2 className="text-lg font-extrabold">Historial</h2>
      <FilterBar>
        <FilterField label="Tipo">
          <select name="kind" defaultValue={f.kind ?? ""} className={filterField}>
            <option value="">Todos</option>
            {kinds.items.map((k) => (
              <option key={k.kind} value={k.kind}>
                {k.label}
              </option>
            ))}
          </select>
        </FilterField>
        <FilterField label="Estado">
          <select name="status" defaultValue={f.status ?? ""} className={filterField}>
            <option value="">Todos</option>
            {Object.entries(EMAIL_STATUS).map(([v, s]) => (
              <option key={v} value={v}>
                {s.label}
              </option>
            ))}
          </select>
        </FilterField>
        <FilterField label="Destinatario" wide>
          <input name="search" type="email" defaultValue={f.search} placeholder="correo@ejemplo.com" className={filterField} />
        </FilterField>
      </FilterBar>
      <EmailLogList items={logs.items} canResend={superadmin} />
      <Pagination basePath="/correos" params={f} page={logs.page} totalPages={logs.totalPages} total={logs.total} noun="correos" />
    </div>
  );
}
