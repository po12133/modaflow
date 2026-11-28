import { Input } from "@modaflow/ui/components/ui/input";
import { COLOR_SUGGESTIONS, TYPE_SUGGESTIONS } from "@/config/products";
import type { ProductFields, SetField } from "@/types/product-form";
import { CategoryPicker } from "./category-picker";
import { FieldBox } from "./field-box";

interface Props {
  fields: ProductFields;
  setField: SetField;
  err: (field: string) => string | undefined;
  categories: { id: string; name: string }[];
  currentCategory: { id: string; name: string } | null;
}

const INPUT = "h-11 text-base md:text-sm";

export function ProductEssentialsSection({ fields, setField, err, categories, currentCategory }: Props) {
  return (
    <section aria-labelledby="data-title" className="grid gap-4 rounded-2xl border bg-card p-4 shadow-sm">
      <h2 id="data-title" className="font-extrabold">
        Datos de la prenda
      </h2>
      <FieldBox id="name" label="Nombre" error={err("name")}>
        <Input
          id="name"
          value={fields.name}
          onChange={(e) => setField("name", e.target.value)}
          maxLength={120}
          required
          placeholder="Ej. Blusa roja de manga larga"
          className={INPUT}
          aria-invalid={Boolean(err("name"))}
        />
      </FieldBox>
      <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
        <FieldBox id="salePrice" label="Precio de venta (Bs)" error={err("salePrice")} className="row-span-3 grid-rows-subgrid">
          <Input
            id="salePrice"
            value={fields.salePrice}
            onChange={(e) => setField("salePrice", e.target.value)}
            inputMode="decimal"
            placeholder="0.00"
            required
            className={`${INPUT} font-bold`}
            aria-invalid={Boolean(err("salePrice"))}
          />
        </FieldBox>
        <FieldBox id="purchasePrice" label="Precio de compra (Bs)" error={err("purchasePrice")} hint="Opcional" className="row-span-3 grid-rows-subgrid">
          <Input
            id="purchasePrice"
            value={fields.purchasePrice ?? ""}
            onChange={(e) => setField("purchasePrice", e.target.value)}
            inputMode="decimal"
            placeholder="0.00"
            className={INPUT}
            aria-invalid={Boolean(err("purchasePrice"))}
          />
        </FieldBox>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <FieldBox id="category" label="Categoría" optional error={err("categoryId")}>
          <CategoryPicker categories={categories} current={currentCategory} value={fields.categoryId} onChange={(v) => setField("categoryId", v)} />
        </FieldBox>
        <FieldBox id="garmentType" label="Tipo de prenda" optional error={err("garmentType")}>
          <Input
            id="garmentType"
            list="garment-types"
            value={fields.garmentType}
            onChange={(e) => setField("garmentType", e.target.value)}
            maxLength={60}
            placeholder="Ej. Blusa"
            className={INPUT}
          />
          <datalist id="garment-types">
            {TYPE_SUGGESTIONS.map((t) => (
              <option key={t} value={t} />
            ))}
          </datalist>
        </FieldBox>
        <FieldBox id="color" label="Color" optional error={err("color")}>
          <Input
            id="color"
            list="colors"
            value={fields.color}
            onChange={(e) => setField("color", e.target.value)}
            maxLength={40}
            placeholder="Ej. Rojo"
            className={INPUT}
          />
          <datalist id="colors">
            {COLOR_SUGGESTIONS.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </FieldBox>
        <FieldBox id="brand" label="Marca" optional error={err("brand")}>
          <Input id="brand" value={fields.brand} onChange={(e) => setField("brand", e.target.value)} maxLength={60} placeholder="Ej. Zara" className={INPUT} />
        </FieldBox>
      </div>
    </section>
  );
}
