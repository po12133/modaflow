import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { LogoutButton, PageHeader } from "@/components/dashboard/common";
import { ACCOUNT_NAV, navItem } from "@/components/dashboard/nav-items";

export const metadata: Metadata = { title: "Más" };

// Per-request page (reads the session through the API).
export const instant = false;

/** Mobile "Más" menu (top bar): sections that don't fit in the bottom bar. */
export default function MorePage() {
  return (
    <>
      <PageHeader title="Más opciones" />
      <nav aria-label="Más opciones" className="grid gap-2">
        {[
          { ...navItem("/dashboard/ventas"), label: "Historial de ventas" },
          { ...navItem("/dashboard/catalogo"), label: "Catálogo online" },
          ...ACCOUNT_NAV,
        ].map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="flex min-h-14 items-center gap-3 rounded-2xl border bg-card px-4 font-bold text-ink-2 shadow-sm hover:border-ring"
          >
            <Icon className="size-5 text-primary" aria-hidden="true" />
            {label}
            <ChevronRight className="ml-auto size-4 text-muted-foreground" aria-hidden="true" />
          </Link>
        ))}
        <LogoutButton className="mt-4 min-h-14 justify-center rounded-2xl border border-destructive/30 bg-destructive/5 px-4 font-bold text-destructive hover:bg-destructive/10 [&>svg]:text-destructive" />
      </nav>
    </>
  );
}
