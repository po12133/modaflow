"use client";

import { Check } from "lucide-react";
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

const mark = <Check className="size-4 text-white drop-shadow" aria-hidden="true" />;

export interface ExtraOption {
  value: string;
  label: string;
  color: string;
}

interface Props {
  name: string;
  label: string;
  hint: string;
  state: FormState;
  value: string;
  onChange: (value: string) => void;
  extra?: ExtraOption;
}

/** Controlled color picker: "" means the ModaFlow colors; `extra` adds one more choice (e.g. same as another color). */
export function ColorPicker({ name, label, hint, state, value, onChange, extra }: Props) {
  const custom = value !== "" && value !== extra?.value;
  return (
    <Field label={label} name={name} optional state={state} hint={hint}>
      {(a11y) => (
        <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label={label}>
          <button
            type="button"
            role="radio"
            aria-checked={value === ""}
            aria-label="Colores de ModaFlow"
            title="Colores de ModaFlow"
            onClick={() => onChange("")}
            className={cn(swatch(value === ""), "bg-brand-gradient")}
          >
            {value === "" && mark}
          </button>
          {extra && (
            <button
              type="button"
              role="radio"
              aria-checked={value === extra.value}
              aria-label={extra.label}
              title={extra.label}
              onClick={() => onChange(extra.value)}
              className={cn(swatch(value === extra.value), "relative overflow-hidden")}
              style={{ backgroundColor: extra.color }}
            >
              <span aria-hidden="true" className="absolute inset-x-0 bottom-0 bg-black/45 text-[0.55rem] leading-3 font-bold text-white">
                =
              </span>
              {value === extra.value && mark}
            </button>
          )}
          {COLOR_PRESETS.map((preset) => (
            <button
              key={preset.value}
              type="button"
              role="radio"
              aria-checked={value === preset.value}
              aria-label={preset.name}
              title={preset.name}
              onClick={() => onChange(preset.value)}
              className={swatch(value === preset.value)}
              style={{ backgroundColor: preset.value }}
            >
              {value === preset.value && mark}
            </button>
          ))}
          <label className="relative grid size-10 cursor-pointer place-items-center overflow-hidden rounded-full ring-1 ring-black/10">
            <span className="sr-only">Elegir otro color</span>
            <span aria-hidden="true" className="absolute inset-0 bg-[conic-gradient(red,yellow,lime,cyan,blue,magenta,red)]" />
            <input
              type="color"
              value={(custom ? value : BRAND_COLORS.moradoModa).toLowerCase()}
              onChange={(e) => onChange(e.target.value.toUpperCase())}
              className="absolute inset-0 size-full cursor-pointer opacity-0"
              {...a11y}
            />
          </label>
          {custom && (
            <span className="ml-1 inline-flex items-center gap-2 rounded-lg bg-muted px-2.5 py-1.5 font-mono text-xs font-semibold">
              <span aria-hidden="true" className="size-3 rounded-full" style={{ backgroundColor: value }} />
              {value}
            </span>
          )}
        </div>
      )}
    </Field>
  );
}
