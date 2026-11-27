import type { Metadata } from "next";
import Link from "next/link";
import { Pagination } from "@modaflow/ui/components/pagination";
import { searchParam as one } from "@modaflow/ui/lib/search-params";
import { cn } from "@modaflow/ui/lib/utils";
import { ContactMessageList } from "@/components/contact/contact-message-list";
import { CONTACT_FILTERS } from "@/config/contact";
import { getContactMessages } from "@/services/contact";

export const metadata: Metadata = { title: "Mensajes" };

export const instant = false;

export default async function MessagesPage({ searchParams }: PageProps<"/mensajes">) {
  const sp = await searchParams;
  const f = { status: one(sp.status) === "ATTENDED" ? "ATTENDED" : one(sp.status) === "NEW" ? "NEW" : undefined, source: one(sp.source) || undefined };
  const filter = CONTACT_FILTERS.find((x) => x.status === f.status && x.source === f.source) ?? CONTACT_FILTERS[CONTACT_FILTERS.length - 1]!;
  const data = await getContactMessages({ ...f, page: Math.max(1, Number(one(sp.page)) || 1) });
  return (
    <div className="grid gap-4">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight">Mensajes</h1>
        <p className="text-sm text-muted-foreground">
          Formulario de contacto del sitio web y atención al cliente de las tiendas · {data.unattended} sin atender
        </p>
      </header>
      <nav aria-label="Filtrar mensajes" className="flex flex-wrap gap-2">
        {CONTACT_FILTERS.map((x) => (
          <Link
            key={x.label}
            href={`/mensajes${x.status ? `?status=${x.status}` : x.source ? `?source=${x.source}` : ""}`}
            className={cn("h-9 rounded-full border px-3 py-1.5 text-sm font-bold", x === filter ? "bg-primary text-white" : "bg-card")}
          >
            {x.label}
          </Link>
        ))}
      </nav>
      <ContactMessageList items={data.items} />
      <Pagination basePath="/mensajes" params={f} page={data.page} totalPages={data.totalPages} total={data.total} noun="mensajes" />
    </div>
  );
}
