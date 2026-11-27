import type { Metadata } from "next";
import { CreateCategoryDialog, DeleteCategoryDialog, EditCategoryDialog } from "@/components/categories/category-dialogs";
import { getMe } from "@/lib/dal";
import { getAdminCategories } from "@/services/categories";

export const metadata: Metadata = { title: "Categorías" };

export const instant = false;

export default async function CategoriesPage() {
  const [categories, me] = await Promise.all([getAdminCategories(), getMe()]);
  const canEdit = me?.role === "SUPERADMIN";
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="grid gap-1">
          <h1 className="text-2xl font-extrabold tracking-tight">Categorías</h1>
          <p className="text-sm text-muted-foreground">Lista única para todas las tiendas. Las tiendas solo pueden elegir entre las activas; la IA también.</p>
        </div>
        {canEdit && <CreateCategoryDialog />}
      </div>
      <ul className="divide-y overflow-hidden rounded-2xl border bg-card shadow-sm">
        {categories.map((c) => (
          <li key={c.id} className="flex min-h-16 flex-wrap items-center gap-3 px-4 py-2">
            <span className="w-10 text-sm tabular-nums text-muted-foreground">{c.sortOrder}</span>
            <span className="flex-1 font-semibold">
              {c.name}
              {!c.isActive && <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-[0.7rem] font-bold text-ink-2">Inactiva</span>}
            </span>
            <span className="text-sm text-muted-foreground">
              {c.products} {c.products === 1 ? "prenda" : "prendas"} · {c.tenants} {c.tenants === 1 ? "tienda" : "tiendas"}
            </span>
            {canEdit && (
              <span className="flex gap-2">
                <EditCategoryDialog category={c} />
                <DeleteCategoryDialog category={c} />
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
