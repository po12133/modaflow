import Link from "next/link";
import type { Movement, Paginated } from "@/types";
import { MovementList } from "./movement-list";

export function RecentMovements({ productId, movements }: { productId: string; movements: Paginated<Movement> }) {
  return (
    <section aria-labelledby="history-title" className="grid gap-3">
      <div className="flex items-center justify-between">
        <h2 id="history-title" className="text-lg font-extrabold">
          Últimos movimientos
        </h2>
        {movements.total > movements.items.length && (
          <Link href={`/dashboard/inventario/movimientos?productId=${productId}`} className="text-sm font-semibold text-primary">
            Ver todos ({movements.total})
          </Link>
        )}
      </div>
      <MovementList movements={movements.items} showProduct={false} />
    </section>
  );
}
