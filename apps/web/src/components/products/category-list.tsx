import type { Category } from "@/lib/types";

export function CategoryList({ categories }: { categories: Category[] }) {
  return (
    <ul className="divide-y overflow-hidden rounded-2xl border bg-card shadow-sm">
      {categories.map((c) => (
        <li key={c.id} className="flex min-h-14 items-center gap-2 px-3.5 py-2">
          <span className="flex-1 font-semibold">{c.name}</span>
          <span className="text-sm text-muted-foreground">
            {c.productCount} {c.productCount === 1 ? "producto" : "productos"}
          </span>
        </li>
      ))}
    </ul>
  );
}
