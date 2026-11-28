"use client";

import { ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { cn } from "../lib/utils";

export type Choice = readonly [value: string, label: string];

interface ChoiceSelectProps {
  label: string;
  value: string;
  options: readonly Choice[];
  onChange: (value: string) => void;
  showLabel?: boolean;
  busy?: boolean;
  className?: string;
}

export function ChoiceSelect({ label, value, options, onChange, showLabel = false, busy, className }: ChoiceSelectProps) {
  return (
    <label className={cn("grid min-w-0 gap-1 text-xs font-semibold text-ink-2", className)}>
      <span className={showLabel ? undefined : "sr-only"}>{label}</span>
      <span className="relative block">
        <select
          value={value}
          aria-busy={busy}
          onChange={(e) => onChange(e.target.value)}
          className="h-11 w-full min-w-0 appearance-none truncate rounded-xl border border-input bg-card pr-9 pl-3 text-base font-semibold text-foreground md:h-10 md:text-sm"
        >
          {options.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
      </span>
    </label>
  );
}

/** Navigation menu as a select: each option is a link (href, label). */
export function LinkSelect({ label, value, options, showLabel, className }: Omit<ChoiceSelectProps, "onChange" | "busy">) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <ChoiceSelect
      label={label}
      value={value}
      options={options}
      showLabel={showLabel}
      busy={pending}
      className={className}
      onChange={(href) => start(() => router.push(href, { scroll: false }))}
    />
  );
}
