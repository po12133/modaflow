"use client";

import { dialogField } from "@/components/action-dialog";
import { AI_CREDIT_PROVIDERS } from "@/config/expenses";
import type { AiCreditProvider } from "@/types/consumption";

const choice =
  "flex h-10 items-center justify-center rounded-xl border text-xs font-semibold has-[:checked]:border-primary has-[:checked]:bg-primary/10 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring";

interface Props {
  provider: AiCreditProvider | null;
  onProvider: (p: AiCreditProvider) => void;
  creditUsd?: string | null;
}

export function ExpenseAiFields({ provider, onProvider, creditUsd }: Props) {
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-1 text-xs font-semibold">Proveedor de IA</legend>
      <div className="grid grid-cols-2 gap-2">
        {(Object.entries(AI_CREDIT_PROVIDERS) as [AiCreditProvider, { label: string }][]).map(([value, p]) => (
          <label key={value} className={choice}>
            <input type="radio" name="aiProvider" value={value} required checked={provider === value} onChange={() => onProvider(value)} className="sr-only" />
            {p.label}
          </label>
        ))}
      </div>
      {provider && <span className="text-xs text-muted-foreground">{AI_CREDIT_PROVIDERS[provider].hint}</span>}
      {provider && (
        <label className="grid gap-1 text-xs font-semibold">
          Crédito cargado (USD)
          <input name="creditUsd" inputMode="decimal" required defaultValue={creditUsd ?? ""} placeholder="Ej. 50" className={dialogField} />
          <span className="font-normal text-muted-foreground">
            {provider === "teamsoclo"
              ? "Los dólares de crédito del paquete. Abajo pones lo que pagaste de verdad."
              : "Los dólares que cargaste en la consola de Anthropic."}
          </span>
        </label>
      )}
      {provider === "anthropic" && (
        <>
          <input type="hidden" name="billing" value="PREPAID" />
          <input type="hidden" name="status" value="PAID" />
        </>
      )}
    </fieldset>
  );
}
