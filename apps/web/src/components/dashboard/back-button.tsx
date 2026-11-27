"use client";

import { ArrowLeft } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { parentPath } from "@/lib/back-navigation";
import { showsBackButton } from "@/lib/menu-session";
import { MORE_ITEM, TAB_ROOTS } from "./nav-items";
import { previousPageFor, useRecordPageHistory } from "./use-page-history";

const NO_BACK = [...TAB_ROOTS, MORE_ITEM.href];

export function BackButton() {
  const pathname = usePathname();
  const router = useRouter();
  useRecordPageHistory();

  const parent = parentPath(pathname);
  if (!parent || !showsBackButton(pathname, parent, NO_BACK)) return null;
  const fallback = parent;

  return (
    <button
      type="button"
      onClick={() => router.push(previousPageFor(pathname) ?? fallback)}
      aria-label="Volver"
      className="grid size-10 shrink-0 place-items-center rounded-xl border bg-white text-ink-2 shadow-sm transition active:scale-95 hover:bg-muted"
    >
      <ArrowLeft className="size-5" aria-hidden="true" />
    </button>
  );
}
