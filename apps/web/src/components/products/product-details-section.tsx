import { Input } from "@modaflow/ui/components/ui/input";
import { Textarea } from "@modaflow/ui/components/ui/textarea";
import { formatDate } from "@modaflow/ui/lib/format";
import type { ProductFields, SetField } from "@/types/product-form";
import { FieldBox } from "./field-box";
import { TagInput } from "./tag-input";

interface Props {
  fields: ProductFields;
  setField: SetField;
  err: (field: string) => string | undefined;
  editing: boolean;
  createdAt: string | undefined;
}

const INPUT = "h-11 text-base md:text-sm";

export function ProductDetailsSection({ fields, setField, err, editing, createdAt }: Props) {
  return (
    <details className="group rounded-2xl border bg-card p-4 shadow-sm" open={editing || undefined}>
      <summary className="cursor-pointer list-none font-extrabold">
        Más datos <span className="font-normal text-muted-foreground">(opcional)</span>
      </summary>
      <div className="mt-4 grid gap-4">
        <FieldBox id="description" label="Descripción breve" optional error={err("description")}>
          <Textarea
            id="description"
            value={fields.description}
            onChange={(e) => setField("description", e.target.value)}
            maxLength={500}
            className="min-h-20 text-base md:text-sm"
          />
        </FieldBox>
        <FieldBox id="tags" label="Etiquetas" optional error={err("tags")} hint="Ayudan a encontrar la prenda: casual, verano, floral…">
          <TagInput id="tags" value={fields.tags} onChange={(v) => setField("tags", v)} />
        </FieldBox>
        <div className="grid gap-3 sm:grid-cols-2">
          <FieldBox id="style" label="Estilo" optional>
            <Input
              id="style"
              value={fields.style}
              onChange={(e) => setField("style", e.target.value)}
              maxLength={60}
              placeholder="Ej. Casual"
              className={INPUT}
            />
          </FieldBox>
          <FieldBox id="secondaryColors" label="Otros colores" optional hint="Separados por comas.">
            <Input
              id="secondaryColors"
              value={fields.secondaryColors}
              onChange={(e) => setField("secondaryColors", e.target.value)}
              maxLength={200}
              className={INPUT}
            />
          </FieldBox>
          <FieldBox id="sku" label="Código / SKU" optional error={err("sku")} hint={editing ? undefined : "Si lo dejas vacío se genera solo."}>
            <Input
              id="sku"
              value={fields.sku}
              onChange={(e) => setField("sku", e.target.value.toUpperCase())}
              maxLength={48}
              placeholder="Automático"
              className={`${INPUT} font-mono`}
            />
          </FieldBox>
          <FieldBox id="lowStock" label="Avisar con stock bajo desde" optional hint="0 = sin aviso (útil para prendas únicas).">
            <Input
              id="lowStock"
              type="number"
              inputMode="numeric"
              min={0}
              max={10000}
              value={fields.lowStockThreshold}
              onChange={(e) => setField("lowStockThreshold", Math.max(0, Math.trunc(Number(e.target.value) || 0)))}
              className={INPUT}
            />
          </FieldBox>
        </div>
        <p className="text-sm text-muted-foreground">
          Fecha de registro: <b className="text-foreground">{formatDate(createdAt ?? new Date().toISOString())}</b>
        </p>
      </div>
    </details>
  );
}
