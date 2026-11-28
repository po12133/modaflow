"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import { Input } from "@modaflow/ui/components/ui/input";
import { useUrlUpdate } from "@modaflow/ui/hooks/use-url-update";

const selectClass = "h-11 w-full min-w-0 rounded-xl border border-input bg-card px-2.5 text-base md:h-10 md:text-sm";

export function UrlSelect({ name, label, value, options }: { name: string; label: string; value: string; options: [string, string][] }) {
  const { update, pending } = useUrlUpdate();
  return (
    <label className="grid min-w-0 gap-1 text-xs font-semibold text-ink-2">
      {label}
      <select aria-busy={pending} value={value} onChange={(e) => update({ [name]: e.target.value || undefined })} className={selectClass}>
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );
}

export function UrlSearch({ name, label, placeholder, value }: { name: string; label: string; placeholder: string; value: string }) {
  const { update } = useUrlUpdate();
  const [text, setText] = useState(value);
  return (
    <form
      className="relative min-w-0"
      onSubmit={(e) => {
        e.preventDefault();
        update({ [name]: text.trim() || undefined });
      }}
    >
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
      <Input
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => text.trim() !== value && update({ [name]: text.trim() || undefined })}
        placeholder={placeholder}
        aria-label={label}
        className="h-11 bg-card pl-9 text-base md:h-10 md:text-sm"
      />
    </form>
  );
}

export function UrlToggle({ name, label, checked }: { name: string; label: string; checked: boolean }) {
  const { update } = useUrlUpdate();
  return (
    <label className="flex items-center gap-2 text-sm font-semibold text-ink-2">
      <input type="checkbox" checked={checked} onChange={(e) => update({ [name]: e.target.checked ? "true" : undefined })} className="size-5 accent-primary" />
      {label}
    </label>
  );
}
