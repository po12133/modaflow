import { cn } from "@modaflow/ui/lib/utils";

export type MovementKind = "entry" | "exit" | "adjust_in" | "adjust_out";

const KINDS: { value: MovementKind; label: string; admin?: boolean }[] = [
  { value: "entry", label: "Entrada" },
  { value: "exit", label: "Salida" },
  { value: "adjust_in", label: "Ajuste +", admin: true },
  { value: "adjust_out", label: "Ajuste −", admin: true },
];

interface Props {
  value: MovementKind;
  onChange: (kind: MovementKind) => void;
  canAdjust: boolean;
}

export function MovementKindPicker({ value, onChange, canAdjust }: Props) {
  return (
    <div className={cn("grid gap-1 rounded-xl bg-muted p-1", canAdjust ? "grid-cols-4" : "grid-cols-2")} role="radiogroup" aria-label="Tipo de movimiento">
      {KINDS.filter((k) => canAdjust || !k.admin).map((k) => (
        <button
          key={k.value}
          type="button"
          role="radio"
          aria-checked={value === k.value}
          onClick={() => onChange(k.value)}
          className={cn("rounded-lg px-1 py-2 text-xs font-bold sm:text-sm", value === k.value ? "bg-white text-violet-strong shadow-sm" : "text-ink-2")}
        >
          {k.label}
        </button>
      ))}
    </div>
  );
}
