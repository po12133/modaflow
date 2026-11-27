"use client";

import { useState } from "react";
import { BRAND_COLORS } from "@modaflow/ui/config/brand";
import { primaryChoice, SAME_AS_PRIMARY, secondaryChoice, secondaryValue } from "@/lib/store-colors";
import type { FormState } from "@/types";
import { ColorPicker } from "./color-field";

interface Props {
  state: FormState;
  primary?: string;
  secondary?: string;
}

export function StoreColors({ state, primary, secondary }: Props) {
  const [main, setMain] = useState(() => primaryChoice(state.values?.primaryColor ?? primary));
  const [second, setSecond] = useState(() => secondaryChoice(state.values?.secondaryColor ?? secondary, state.values?.primaryColor ?? primary));
  return (
    <div className="grid gap-4">
      <ColorPicker
        name="primaryColor"
        label="Color principal"
        hint={main ? "Botones, precios y encabezados de tu catálogo y documentos." : "Sin elegir, se usan los colores de ModaFlow."}
        state={state}
        value={main}
        onChange={setMain}
      />
      <ColorPicker
        name="secondaryColor"
        label="Color secundario"
        hint={second === SAME_AS_PRIMARY ? "Igual que el color principal." : "Detalles y etiquetas de tu catálogo. Puede ser el mismo que el principal."}
        state={state}
        value={second}
        onChange={setSecond}
        extra={{ value: SAME_AS_PRIMARY, label: "Igual al principal", color: main || BRAND_COLORS.moradoModa }}
      />
      <input type="hidden" name="primaryColor" value={main} />
      <input type="hidden" name="secondaryColor" value={secondaryValue(second, main)} />
    </div>
  );
}
