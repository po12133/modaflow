"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@modaflow/ui/lib/utils";
import { MORE_ITEM } from "./nav-items";
import { useMenuSession } from "./use-menu-session";

export function MoreButton() {
  const router = useRouter();
  const menu = useMenuSession();
  const Icon = menu.open ? X : MORE_ITEM.icon;
  return (
    <Link
      href={MORE_ITEM.href}
      aria-label={menu.open ? "Cerrar menú" : "Más opciones"}
      aria-expanded={menu.open}
      aria-current={menu.inMenu ? "page" : undefined}
      onClick={(e) => {
        if (!menu.open) return;
        e.preventDefault();
        router.push(menu.close());
      }}
      className={cn(
        "ml-auto grid size-10 place-items-center rounded-xl border bg-white text-ink-2 shadow-sm lg:hidden",
        menu.inMenu && "border-ring text-violet-strong",
      )}
    >
      <Icon className="size-5" aria-hidden="true" />
    </Link>
  );
}
