import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { PageHeader } from "@/components/dashboard/common";
import { SETTINGS_SECTIONS } from "@/config/settings-sections";

export const metadata: Metadata = { title: "Configuración" };

export const instant = false;

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Configuración" description="Ajusta tu tienda, tu catálogo y tu cuenta." />
      <nav aria-label="Configuración" className="grid gap-2 sm:grid-cols-2">
        {SETTINGS_SECTIONS.map(({ href, label, hint, icon: Icon }) => (
          <Link key={href} href={href} className="flex min-h-16 items-center gap-3 rounded-2xl border bg-card px-4 py-3 shadow-sm hover:border-ring">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <span className="grid min-w-0 gap-0.5">
              <b className="text-ink-2">{label}</b>
              <span className="text-xs text-muted-foreground">{hint}</span>
            </span>
            <ChevronRight className="ml-auto size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          </Link>
        ))}
      </nav>
    </>
  );
}
