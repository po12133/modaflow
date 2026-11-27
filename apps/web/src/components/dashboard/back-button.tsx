"use client";

import { ArrowLeft } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { nextHistory, parentPath } from "@/lib/back-navigation";

export function BackButton() {
  const pathname = usePathname();
  const router = useRouter();
  const history = useRef<string[]>([]);

  useEffect(() => {
    history.current = nextHistory(history.current, pathname);
  }, [pathname]);

  const parent = parentPath(pathname);
  if (!parent) return null;
  const fallback = parent;

  function goBack() {
    if (history.current.length > 1) router.back();
    else router.push(fallback);
  }

  return (
    <button
      type="button"
      onClick={goBack}
      aria-label="Volver"
      className="grid size-10 shrink-0 place-items-center rounded-xl border bg-white text-ink-2 shadow-sm transition active:scale-95 hover:bg-muted"
    >
      <ArrowLeft className="size-5" aria-hidden="true" />
    </button>
  );
}
