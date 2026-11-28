import { LinkSelect } from "@modaflow/ui/components/choice-select";
import { catalogQuery } from "@/lib/catalog";
import type { PublicCategory } from "@/types/catalog";

export function CategoryChips({ base, categories, active }: { base: string; categories: PublicCategory[]; active?: string }) {
  if (categories.length === 0) return null;
  const href = (slug?: string) => (slug ? `${base}${catalogQuery({ category: slug })}` : base);
  return (
    <LinkSelect
      label="Categoría"
      value={href(active)}
      options={[[href(), "Todas las categorías"] as const, ...categories.map((c) => [href(c.slug), c.name] as const)]}
      className="sm:max-w-xs"
    />
  );
}
