"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@modaflow/ui/lib/utils";
import { ACCOUNT_NAV, isActive, MORE_ITEM, navItem } from "./nav-items";
import { previousPageFor } from "./use-page-history";

const MORE_ROUTES = [MORE_ITEM.href, navItem("/dashboard/catalogo").href, ...ACCOUNT_NAV.map((i) => i.href)];

export function MoreButton() {
  const pathname = usePathname();
  const router = useRouter();
  const active = MORE_ROUTES.some((href) => isActive(pathname, href));
  const open = pathname === MORE_ITEM.href;
  const Icon = open ? X : MORE_ITEM.icon;
  return (
    <Link
      href={MORE_ITEM.href}
      aria-label={open ? "Cerrar menú" : "Más opciones"}
      aria-expanded={open}
      aria-current={active ? "page" : undefined}
      onClick={(e) => {
        if (!open) return;
        e.preventDefault();
        router.push(previousPageFor(pathname) ?? "/dashboard");
      }}
      className={cn(
        "ml-auto grid size-10 place-items-center rounded-xl border bg-white text-ink-2 shadow-sm lg:hidden",
        active && "border-ring text-violet-strong",
      )}
    >
      <Icon className="size-5" aria-hidden="true" />
    </Link>
  );
}
