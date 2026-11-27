import { Minus, Plus } from "lucide-react";

const MAX = 100000;

export function QuantityStepper({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  return (
    <div className="flex items-center rounded-xl border bg-card" role="group" aria-label={label}>
      <button
        type="button"
        onClick={() => onChange(Math.max(0, value - 1))}
        className="grid size-11 place-items-center text-ink-2"
        aria-label="Restar una unidad"
      >
        <Minus className="size-4" aria-hidden="true" />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={0}
        max={MAX}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => onChange(Math.max(0, Math.min(MAX, Math.trunc(Number(e.target.value) || 0))))}
        className="h-11 w-14 bg-transparent text-center text-base font-bold outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
        aria-label={`${label}: cantidad`}
      />
      <button
        type="button"
        onClick={() => onChange(Math.min(MAX, value + 1))}
        className="grid size-11 place-items-center text-ink-2"
        aria-label="Sumar una unidad"
      >
        <Plus className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}
