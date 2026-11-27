"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { nextHistory, previousPage } from "@/lib/back-navigation";

let stack: string[] = [];

export function useRecordPageHistory() {
  const pathname = usePathname();
  const query = useSearchParams().toString();

  useEffect(() => {
    stack = nextHistory(stack, query ? `${pathname}?${query}` : pathname);
  }, [pathname, query]);
}

export function previousPageFor(pathname: string): string | null {
  return previousPage(stack, pathname);
}
