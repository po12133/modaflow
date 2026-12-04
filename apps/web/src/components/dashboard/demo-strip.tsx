import Link from "next/link";
import { MonitorPlay } from "lucide-react";
import type { DemoMode } from "@/types";

const TEXT: Record<DemoMode, string> = {
  LIVE: "Estás en la tienda de demostración: lo que hagas lo ven otros visitantes y se borra cada noche.",
  PREPARING: "Tienda de demostración en preparación: guarda la base desde el panel de administración cuando esté lista.",
};

export function DemoStrip({ mode }: { mode: DemoMode | null }) {
  if (!mode) return null;
  return (
    <div role="status" className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b bg-secondary px-4 py-2.5 text-sm text-violet-strong lg:px-6">
      <MonitorPlay className="size-4 shrink-0" aria-hidden="true" />
      <p className="min-w-0 flex-1">{TEXT[mode]}</p>
      {mode === "LIVE" && (
        <Link href="/registro" className="font-bold underline">
          Crear mi tienda gratis
        </Link>
      )}
    </div>
  );
}
