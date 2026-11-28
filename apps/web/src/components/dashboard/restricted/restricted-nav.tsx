"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { ACCOUNT_NAV, isActive } from "@/components/dashboard/nav-items";
import { pathAllowed, restrictedHome, restrictedPaths, type PanelAccess } from "@/lib/panel-access";
import { cn } from "@modaflow/ui/lib/utils";

const ACCOUNT_ITEM = { href: "/dashboard/cuenta", label: "Mi cuenta" };

export function RestrictedNav({ access }: { access: PanelAccess }) {
  const pathname = usePathname();
  const router = useRouter();
  const allowed = new Set(restrictedPaths(access));
  const items: { href: string; label: string }[] = [...ACCOUNT_NAV.filter((i) => allowed.has(i.href)), ACCOUNT_ITEM];

  useEffect(() => {
    if (!pathAllowed(access, pathname)) router.replace(restrictedHome(access));
  }, [access, pathname, router]);

  return (
    <nav aria-label="Secciones disponibles" className="flex gap-1.5 overflow-x-auto pb-1">
      {items.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "shrink-0 rounded-full px-3.5 py-2 text-sm font-bold whitespace-nowrap",
              active ? "bg-primary text-white" : "bg-card text-ink-2 shadow-sm hover:bg-muted",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
