import { X } from "lucide-react";
import { Input } from "@modaflow/ui/components/ui/input";
import { cn } from "@modaflow/ui/lib/utils";
import type { Discount } from "@/types";

interface Props {
  value: Discount | null;
  onChange: (d: Discount | null) => void;
  label: string;
  error?: string;
}

export function DiscountEditor({ value, onChange, label, error }: Props) {
  const type = value?.type ?? "AMOUNT";
  return (
    <div className="grid gap-1">
      <div className="flex items-center gap-2">
        <div className="flex rounded-lg bg-muted p-0.5" role="radiogroup" aria-label={`${label}: tipo`}>
          {(["AMOUNT", "PERCENT"] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="radio"
              aria-checked={type === t}
              onClick={() => onChange({ type: t, value: value?.value ?? "" })}
              className={cn("h-8 min-w-10 rounded-md px-2 text-sm font-bold", type === t ? "bg-white text-violet-strong shadow-sm" : "text-ink-2")}
            >
              {t === "AMOUNT" ? "Bs" : "%"}
            </button>
          ))}
        </div>
        <Input
          inputMode="decimal"
          value={value?.value ?? ""}
          onChange={(e) => onChange(e.target.value.trim() === "" ? null : { type, value: e.target.value.replace(",", ".") })}
          placeholder="0"
          aria-label={label}
          aria-invalid={Boolean(error)}
          className="h-9 w-24 text-base md:text-sm"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="grid size-8 place-items-center rounded-lg text-muted-foreground"
            aria-label={`Quitar ${label.toLowerCase()}`}
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>
      {error && <p className="text-xs font-medium text-destructive">{error}</p>}
    </div>
  );
}
