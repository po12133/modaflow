import { Minus, Plus, Tag, Trash2 } from "lucide-react";
import { formatMoney, variantLabel } from "@modaflow/ui/lib/format";
import { cn } from "@modaflow/ui/lib/utils";
import { discountLabel } from "@/lib/pos-cart";
import { fromCents, type LineResult } from "@/lib/sale-math";
import type { PosCartLine } from "@/types/pos";
import { DiscountEditor } from "./discount-editor";

interface Props {
  line: PosCartLine;
  result: LineResult | undefined;
  discountError: string | undefined;
  discountOpen: boolean;
  onToggleDiscount: () => void;
  onUpdate: (patch: Partial<PosCartLine>) => void;
  onRemove: () => void;
}

export function CartLineItem({ line, result, discountError, discountOpen, onToggleDiscount, onUpdate, onRemove }: Props) {
  const atMax = line.quantity >= line.available;
  return (
    <li className="rounded-xl border bg-card p-2.5">
      <div className="flex gap-2.5">
        <span className="size-14 shrink-0 overflow-hidden rounded-lg bg-muted">
          {line.thumbUrl && (
            // eslint-disable-next-line @next/next/no-img-element -- signed S3 URL
            <img src={line.thumbUrl} alt="" className="size-full object-cover" />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold">{line.name}</p>
          <p className="truncate text-xs text-muted-foreground">
            {variantLabel(line)} · <span className="font-mono">{line.sku}</span>
          </p>
          <p className="text-xs text-muted-foreground">
            {formatMoney(line.unitPrice)}
            {result && result.unitDiscountCents > 0 && (
              <>
                {" "}
                → <b className="text-success-foreground">{formatMoney(fromCents(result.finalUnitPriceCents))}</b>
              </>
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={onRemove}
          className="grid size-9 place-items-center rounded-lg text-muted-foreground hover:text-destructive"
          aria-label={`Quitar ${line.name}`}
        >
          <Trash2 className="size-4" aria-hidden="true" />
        </button>
      </div>
      <div className="mt-2 flex items-center justify-between gap-2">
        <div className="flex items-center rounded-xl border" role="group" aria-label={`Cantidad de ${line.name}`}>
          <button
            type="button"
            onClick={() => (line.quantity > 1 ? onUpdate({ quantity: line.quantity - 1 }) : onRemove())}
            className="grid size-10 place-items-center"
            aria-label="Restar una unidad"
          >
            <Minus className="size-4" aria-hidden="true" />
          </button>
          <span className="w-8 text-center font-bold" aria-live="polite">
            {line.quantity}
          </span>
          <button
            type="button"
            onClick={() => onUpdate({ quantity: line.quantity + 1 })}
            disabled={atMax}
            className="grid size-10 place-items-center disabled:opacity-30"
            aria-label="Sumar una unidad"
          >
            <Plus className="size-4" aria-hidden="true" />
          </button>
        </div>
        <button
          type="button"
          onClick={onToggleDiscount}
          aria-expanded={discountOpen}
          className={cn(
            "inline-flex h-9 items-center gap-1 rounded-lg px-2 text-xs font-bold",
            line.discount ? "bg-success/10 text-success-foreground" : "text-primary",
          )}
        >
          <Tag className="size-3.5" aria-hidden="true" />
          {line.discount ? discountLabel(line.discount) : "Descuento"}
        </button>
        <b className="text-sm">{result ? formatMoney(fromCents(result.lineTotalCents)) : "—"}</b>
      </div>
      {atMax && <p className="mt-1 text-[0.7rem] text-muted-foreground">Máximo disponible: {line.available}</p>}
      {(discountOpen || discountError) && (
        <div className="mt-2 border-t pt-2">
          <DiscountEditor label="Descuento por unidad" value={line.discount} onChange={(d) => onUpdate({ discount: d })} error={discountError} />
        </div>
      )}
    </li>
  );
}
