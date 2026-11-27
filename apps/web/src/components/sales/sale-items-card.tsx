import Link from "next/link";
import { formatMoney, PAYMENT_LABELS, variantLabel } from "@modaflow/ui/lib/format";
import type { SaleDetail } from "@/types";

const percent = (type: string | null, value: string | null) => (type === "PERCENT" ? ` (${Number(value)} %)` : "");

function Line({ label, value, className = "flex justify-between" }: { label: string; value: string; className?: string }) {
  return (
    <div className={className}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

export function SaleItemsCard({ sale }: { sale: SaleDetail }) {
  const saving = "flex justify-between text-success-foreground";
  const muted = "flex justify-between text-muted-foreground";
  return (
    <section aria-labelledby="items-title" className="rounded-2xl border bg-card p-4 shadow-sm">
      <h2 id="items-title" className="mb-3 font-extrabold">
        Prendas vendidas
      </h2>
      <ul className="divide-y">
        {sale.items.map((item) => (
          <li key={item.id} className="flex justify-between gap-3 py-2.5 text-sm">
            <div className="min-w-0">
              <Link href={`/dashboard/productos/${item.productId}`} className="font-bold hover:text-primary">
                {item.productName}
              </Link>
              <p className="text-xs text-muted-foreground">
                {variantLabel(item)} · <span className="font-mono">{item.sku}</span>
              </p>
              <p className="text-xs text-muted-foreground">
                {item.quantity} × {formatMoney(item.unitPrice)}
                {Number(item.unitDiscount) > 0 && (
                  <span className="text-success-foreground">
                    {" "}
                    − {formatMoney(item.unitDiscount)} c/u{percent(item.discountType, item.discountValue)}
                  </span>
                )}
              </p>
            </div>
            <b className="whitespace-nowrap">{formatMoney(item.lineTotal)}</b>
          </li>
        ))}
      </ul>
      <dl className="mt-2 grid gap-1 border-t pt-3 text-sm">
        <Line label="Subtotal" value={formatMoney(sale.subtotal)} />
        {Number(sale.itemsDiscount) > 0 && <Line label="Descuentos por prenda" value={`− ${formatMoney(sale.itemsDiscount)}`} className={saving} />}
        {Number(sale.discountAmount) > 0 && (
          <Line
            label={`Descuento general${percent(sale.discountType, sale.discountValue)}`}
            value={`− ${formatMoney(sale.discountAmount)}`}
            className={saving}
          />
        )}
        <Line label="Total" value={formatMoney(sale.total)} className="flex justify-between text-xl font-extrabold" />
        <Line label="Pago" value={`${PAYMENT_LABELS[sale.paymentMethod]} · confirmado por la vendedora`} className={muted} />
        {sale.amountReceived && (
          <Line label="Recibido / cambio" value={`${formatMoney(sale.amountReceived)} / ${formatMoney(sale.changeGiven ?? "0")}`} className={muted} />
        )}
      </dl>
    </section>
  );
}
