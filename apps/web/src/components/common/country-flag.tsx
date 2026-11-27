import type { PhoneCountry } from "@/config/phone-countries";
import { cn } from "@modaflow/ui/lib/utils";

const FLAGS: Record<PhoneCountry["iso"], string[]> = {
  BO: ["#D52B1E", "#F9E300", "#007934"],
};

export function CountryFlag({ iso, className }: { iso: PhoneCountry["iso"]; className?: string }) {
  const stripes = FLAGS[iso];
  return (
    <svg viewBox="0 0 3 2" className={cn("h-3.5 w-5 shrink-0 rounded-[2px] ring-1 ring-black/10", className)} aria-hidden="true">
      {stripes.map((color, i) => (
        <rect key={color} x="0" y={(i * 2) / stripes.length} width="3" height={2 / stripes.length} fill={color} />
      ))}
    </svg>
  );
}
