import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { PageHeader } from "@/components/dashboard/common";
import { CategoryList } from "@/components/products/category-list";
import { getCategories } from "@/lib/dal";

export const metadata: Metadata = { title: "Categorías" };

// Per-request page (reads the session through the API).
export const instant = false;

export default async function CategoriesPage() {
  const categories = await getCategories();
  return (
    <div className="mx-auto grid w-full max-w-2xl gap-1">
      <Link href="/dashboard/productos" className="mb-2 inline-flex items-center gap-1 text-sm font-semibold text-primary">
        <ChevronLeft className="size-4" aria-hidden="true" /> Productos
      </Link>
      <PageHeader title="Categorías" description="Las categorías las define ModaFlow para todas las tiendas. Aquí ves cuántas prendas tienes en cada una." />
      <CategoryList categories={categories} />
    </div>
  );
}
