"use client";

import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { type MenuScope, nextMenuOrigin } from "@/lib/menu-session";
import { itemActive, MENU_ITEMS, MORE_ITEM } from "./nav-items";
import { previousPageFor } from "./use-page-history";

const SCOPE: MenuScope = {
  menuPath: MORE_ITEM.href,
  inMenu: (pathname) => pathname === MORE_ITEM.href || MENU_ITEMS.some((item) => itemActive(pathname, item)),
};

let origin: string | null = null;
const listeners = new Set<() => void>();

function setOrigin(next: string | null) {
  if (next === origin) return;
  origin = next;
  listeners.forEach((notify) => notify());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useMenuSession() {
  const pathname = usePathname();
  const current = useSyncExternalStore(
    subscribe,
    () => origin,
    () => null,
  );

  useEffect(() => {
    setOrigin(nextMenuOrigin(origin, pathname, previousPageFor(pathname), SCOPE));
  }, [pathname]);

  return {
    open: current !== null || pathname === MORE_ITEM.href,
    inMenu: SCOPE.inMenu(pathname),
    close: () => {
      const target = origin ?? "/dashboard";
      setOrigin(null);
      return target;
    },
  };
}
