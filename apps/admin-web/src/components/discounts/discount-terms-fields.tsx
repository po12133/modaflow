import { dialogField } from "@/components/action-dialog";
import type { DiscountKind } from "@/types/discounts";

interface Props {
  kindName?: string;
  valueName?: string;
  kind?: DiscountKind;
  value?: number;
}

export function DiscountTermsFields({ kindName = "kind", valueName = "value", kind = "PERCENT", value }: Props) {
  const initial = value === undefined ? "" : kind === "AMOUNT" ? (value / 100).toFixed(2) : String(value);
  return (
    <div className="grid grid-cols-2 gap-2">
      <label className="grid gap-1 text-sm font-semibold">
        Tipo de descuento
        <select name={kindName} defaultValue={kind} className={dialogField}>
          <option value="PERCENT">Porcentaje (%)</option>
          <option value="AMOUNT">Monto fijo (Bs)</option>
        </select>
      </label>
      <label className="grid gap-1 text-sm font-semibold">
        Descuento
        <input name={valueName} inputMode="decimal" required defaultValue={initial} placeholder="20" className={dialogField} />
      </label>
    </div>
  );
}
