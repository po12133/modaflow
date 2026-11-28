import Link from "next/link";
import { Eye } from "lucide-react";
import { formatMoney, variantLabel } from "@modaflow/ui/lib/format";
import type { OrderRequestDetail } from "@/types/catalog";

export function RequestItems({ request }: { request: OrderRequestDetail }) {
  return (
    <section aria-label="Prendas" className="rounded-2xl border bg-card p-4 shadow-sm">
      <ul className="divide-y">
        {request.items.map((i) => (
          <li key={`${i.sku}-${i.productId}`} className="flex items-center gap-3 py-2.5 text-sm">
            <span className="min-w-0 flex-1">
              <b className="block">{i.productName}</b>
              <span className="block text-xs text-muted-foreground">
                {variantLabel(i)} · <span className="font-mono">{i.sku}</span> · {i.quantity} × {formatMoney(i.unitPrice)}
              </span>
            </span>
            <b className="whitespace-nowrap">{formatMoney(i.lineTotal)}</b>
            <Link
              href={`/dashboard/productos/${i.productId}`}
              aria-label={`Ver ${i.productName}`}
              title="Ver prenda"
              className="grid size-9 shrink-0 place-items-center rounded-full border bg-card text-primary hover:border-ring"
            >
              <Eye className="size-4" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-2 flex justify-between border-t pt-3 text-lg font-extrabold">
        <span>Total referencial</span>
        <span>{formatMoney(request.total)}</span>
      </p>
    </section>
  );
}
