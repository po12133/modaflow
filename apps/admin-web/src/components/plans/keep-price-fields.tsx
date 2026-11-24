"use client";

import { useState } from "react";
import { dialogField } from "@/components/action-dialog";

const choice = "flex min-h-10 items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold has-[:checked]:border-primary has-[:checked]:bg-primary/10";

interface Props {
  name: string;
  noticeDays: number;
  initial?: "FOREVER" | "UNTIL";
  until?: string | null;
}

export function KeepPriceFields({ name, noticeDays, initial = "FOREVER", until }: Props) {
  const [keep, setKeep] = useState(initial);
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-1 text-xs font-semibold">Tiendas con el precio anterior</legend>
      <label className={choice}>
        <input type="radio" name={name} value="FOREVER" checked={keep === "FOREVER"} onChange={() => setKeep("FOREVER")} className="accent-[#6c4cf5]" />
        Conservan su precio para siempre
      </label>
      <label className={choice}>
        <input type="radio" name={name} value="UNTIL" checked={keep === "UNTIL"} onChange={() => setKeep("UNTIL")} className="accent-[#6c4cf5]" />
        Conservan su precio hasta una fecha
      </label>
      {keep === "UNTIL" && (
        <label className="grid gap-1 text-xs font-semibold">
          Último día con el precio anterior
          <input name="honoredUntil" type="date" required defaultValue={until ?? ""} className={dialogField} />
          <span className="font-normal text-muted-foreground">
            Debe estar al menos a {noticeDays} días. Les avisamos al guardar y 7 días antes; las renovaciones hasta ese día mantienen su precio.
          </span>
        </label>
      )}
    </fieldset>
  );
}
