import { CircleAlert } from "lucide-react";
import { formatMoney, variantLabel } from "@modaflow/ui/lib/format";
import type { SalePreview } from "@/types";

function Row({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className={tone ?? "flex justify-between"}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

export function CheckoutSummary({ preview }: { preview: SalePreview }) {
  return (
    <>
      <ul className="grid gap-1.5 text-sm">
        {preview.items.map((item) => (
          <li key={item.variantId} className="flex justify-between gap-2">
            <span className="min-w-0">
              <span className="block truncate font-semibold">
                {item.quantity} × {item.productName}
              </span>
              <span className="text-xs text-muted-foreground">
                {variantLabel(item)}
                {Number(item.unitDiscount) > 0 && ` · desc. ${formatMoney(item.unitDiscount)} c/u`}
              </span>
            </span>
            <b>{formatMoney(item.lineTotal)}</b>
          </li>
        ))}
      </ul>
      {preview.issues.length > 0 && (
        <div role="alert" className="grid gap-1 rounded-xl bg-destructive/5 px-3 py-2 text-sm font-semibold text-destructive">
          {preview.issues.map((i) => (
            <p key={i.variantId} className="flex gap-2">
              <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" /> {i.message}
            </p>
          ))}
          <p className="font-normal">Ajusta la venta antes de confirmar.</p>
        </div>
      )}
      <dl className="grid gap-1 rounded-xl bg-muted/60 p-3 text-sm">
        <Row label="Subtotal" value={formatMoney(preview.subtotal)} />
        {Number(preview.itemsDiscount) > 0 && (
          <Row label="Descuentos por prenda" value={`- ${formatMoney(preview.itemsDiscount)}`} tone="flex justify-between text-success-foreground" />
        )}
        {Number(preview.discountAmount) > 0 && (
          <Row label="Descuento general" value={`- ${formatMoney(preview.discountAmount)}`} tone="flex justify-between text-success-foreground" />
        )}
        <Row label="Total" value={formatMoney(preview.total)} tone="flex justify-between border-t pt-1.5 text-xl font-extrabold" />
      </dl>
    </>
  );
}
