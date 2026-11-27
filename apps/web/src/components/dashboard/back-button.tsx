"use client";

import { ArrowLeft } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { parentPath } from "@/lib/back-navigation";
import { previousPageFor, useRecordPageHistory } from "./use-page-history";

export function BackButton() {
  const pathname = usePathname();
  const router = useRouter();
  useRecordPageHistory();

  const parent = parentPath(pathname);
  if (!parent) return null;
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
