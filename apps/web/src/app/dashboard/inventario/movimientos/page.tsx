import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/dashboard/common";
import { MOVEMENT_LABELS, MovementList } from "@/components/inventory/movement-list";
import { LinkSelect } from "@modaflow/ui/components/choice-select";
import { Pagination } from "@modaflow/ui/components/pagination";
import { InventoryTabs } from "@/components/products/inventory-tabs";
import { isUuid } from "@/lib/query";
import { getMovements } from "@/services/inventory";
import type { MovementType } from "@/types";

export const metadata: Metadata = { title: "Movimientos" };

export const instant = false;

const TYPES = Object.keys(MOVEMENT_LABELS) as MovementType[];

export default async function MovementsPage({ searchParams }: PageProps<"/dashboard/inventario/movimientos">) {
  const raw = await searchParams;
  const type = typeof raw.type === "string" && TYPES.includes(raw.type as MovementType) ? raw.type : undefined;
  const productId = typeof raw.productId === "string" && isUuid(raw.productId) ? raw.productId : undefined;
  const page = typeof raw.page === "string" && /^\d+$/.test(raw.page) ? raw.page : undefined;

  const list = await getMovements({ type, productId, page }, 30);

  const href = (value: string | undefined) => {
    const p = new URLSearchParams();
    if (value) p.set("type", value);
    if (productId) p.set("productId", productId);
    const s = p.toString();
    return s ? `/dashboard/inventario/movimientos?${s}` : "/dashboard/inventario/movimientos";
  };

  return (
    <div className="grid gap-1">
      <PageHeader title="Inventario" description="Historial de entradas, salidas y ajustes." />
      <InventoryTabs />
      {productId && list.items[0] && (
        <p className="mb-2 text-sm">
          Producto: <b>{list.items[0].product.name}</b> ·{" "}
          <Link href="/dashboard/inventario/movimientos" className="font-semibold text-primary">
            ver todos
          </Link>
        </p>
      )}
      <LinkSelect
        label="Tipo de movimiento"
        value={href(type)}
        options={[[href(undefined), "Todos los movimientos"] as const, ...TYPES.map((t) => [href(t), MOVEMENT_LABELS[t]] as const)]}
        className="mb-3 sm:max-w-xs"
      />
      <MovementList movements={list.items} />
      <Pagination
        basePath="/dashboard/inventario/movimientos"
        params={{ type, productId }}
        page={list.page}
        totalPages={list.totalPages}
        total={list.total}
        noun="movimientos"
      />
    </div>
  );
}
