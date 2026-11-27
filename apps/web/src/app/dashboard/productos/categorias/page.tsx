import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/common";
import { CategoryList } from "@/components/products/category-list";
import { getCategories } from "@/lib/dal";
import { Breadcrumbs } from "@/components/dashboard/breadcrumbs";

export const metadata: Metadata = { title: "Categorías" };

// Per-request page (reads the session through the API).
export const instant = false;

export default async function CategoriesPage() {
  const categories = await getCategories();
  return (
    <div className="mx-auto grid w-full max-w-2xl gap-1">
      <Breadcrumbs items={[{ label: "Inventario", href: "/dashboard/productos" }, { label: "Categorías" }]} />
      <PageHeader title="Categorías" description="Las categorías las define ModaFlow para todas las tiendas. Aquí ves cuántas prendas tienes en cada una." />
      <CategoryList categories={categories} />
    </div>
  );
}
