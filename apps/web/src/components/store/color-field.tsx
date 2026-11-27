"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { Field } from "@modaflow/ui/components/form";
import { BRAND_COLORS } from "@modaflow/ui/config/brand";
import { cn } from "@modaflow/ui/lib/utils";
import type { FormState } from "@/types";

const COLOR_PRESETS = [
  { value: "#F24B8A", name: "Coral" },
  { value: "#A52CC0", name: "Orquídea" },
  { value: "#12A88F", name: "Menta" },
  { value: "#2F7CF6", name: "Azul" },
  { value: "#E8970C", name: "Ámbar" },
  { value: "#E0444B", name: "Rojo" },
  { value: "#1B1F3B", name: "Noche" },
];

const swatch = (selected: boolean) =>
  cn(
    "grid size-10 place-items-center rounded-full ring-offset-2 transition-transform active:scale-95",
    selected ? "ring-2 ring-foreground" : "ring-1 ring-black/10",
  );

function initialColor(value: string | undefined): string {
  const upper = (value ?? "").toUpperCase();
  return upper === BRAND_COLORS.moradoModa.toUpperCase() ? "" : upper;
}

export function ColorField({ state, defaultValue }: { state: FormState; defaultValue?: string }) {
  const [color, setColor] = useState(() => initialColor(state.values?.primaryColor ?? defaultValue));
  const hint = color ? "Se usará en tu catálogo y documentos." : "Sin elegir, tu catálogo usa los colores de ModaFlow.";

  return (
    <Field label="Color principal" name="primaryColor" optional state={state} hint={hint}>
      {(a11y) => (
        <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Color de tu tienda">
          <button
            type="button"
            role="radio"
            aria-checked={!color}
            aria-label="Colores de ModaFlow"
            title="Colores de ModaFlow"
            onClick={() => setColor("")}
            className={cn(swatch(!color), "bg-brand-gradient")}
          >
            {!color && <Check className="size-4 text-white drop-shadow" aria-hidden="true" />}
          </button>
          {COLOR_PRESETS.map((preset) => {
            const selected = color === preset.value;
            return (
              <button
                key={preset.value}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={preset.name}
                title={preset.name}
                onClick={() => setColor(preset.value)}
                className={swatch(selected)}
                style={{ backgroundColor: preset.value }}
              >
                {selected && <Check className="size-4 text-white drop-shadow" aria-hidden="true" />}
              </button>
            );
          })}
          <label className="relative grid size-10 cursor-pointer place-items-center overflow-hidden rounded-full ring-1 ring-black/10">
            <span className="sr-only">Elegir otro color</span>
            <span aria-hidden="true" className="absolute inset-0 bg-[conic-gradient(red,yellow,lime,cyan,blue,magenta,red)]" />
            <input
              type="color"
              value={(color || BRAND_COLORS.moradoModa).toLowerCase()}
              onChange={(e) => setColor(e.target.value.toUpperCase())}
              className="absolute inset-0 size-full cursor-pointer opacity-0"
              {...a11y}
            />
          </label>
          {color && (
            <span className="ml-1 inline-flex items-center gap-2 rounded-lg bg-muted px-2.5 py-1.5 font-mono text-xs font-semibold">
              <span aria-hidden="true" className="size-3 rounded-full" style={{ backgroundColor: color }} />
              {color}
            </span>
          )}
          <input type="hidden" name="primaryColor" value={color} />
        </div>
      )}
    </Field>
  );
}
