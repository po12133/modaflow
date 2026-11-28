import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { Tags } from "lucide-react";
import { Pagination } from "@modaflow/ui/components/pagination";
import { Button } from "@modaflow/ui/components/ui/button";
import { formatNumber } from "@modaflow/ui/lib/format";
import { PageHeader } from "@/components/dashboard/common";
import { DeletedNotice } from "@/components/products/deleted-notice";
import { InventoryTabs } from "@/components/products/inventory-tabs";
import { NewProductButton } from "@/components/products/new-product-button";
import { InventoryResults } from "@/components/products/inventory-results";
import { type FilterValues, ProductFilters } from "@/components/products/product-filters";
import { PRODUCT_FILTER_KEYS } from "@/config/filters";
import { INVENTORY_VIEW_COOKIE } from "@/config/products";
import { inventoryView } from "@/lib/product-share";
import { getCategories, getDashboardContext } from "@/lib/dal";
import { pickParams } from "@/lib/query";
import { getProductFilterOptions, getProducts } from "@/services/products";

export const metadata: Metadata = { title: "Productos" };

export const instant = false;

export default async function ProductsPage({ searchParams }: PageProps<"/dashboard/productos">) {
  const raw = await searchParams;
  const params = pickParams(raw, PRODUCT_FILTER_KEYS);
  const [{ subscription, store }, categories, list, jar, options] = await Promise.all([
    getDashboardContext(),
    getCategories(),
    getProducts(params),
    cookies(),
    getProductFilterOptions(),
  ]);
  const { used, limit } = subscription.limits.products;
  const filtering = Boolean(params.search || params.categoryId || params.color || params.size || params.brand || params.availability);

  return (
    <div className="grid gap-1">
      {raw.eliminado === "1" && <DeletedNotice />}
      <PageHeader title="Inventario" description={`${formatNumber(used)} de ${formatNumber(limit)} productos de tu plan`} action={<NewProductButton />} />
      <InventoryTabs />
      <ProductFilters values={params as FilterValues} categories={categories} options={options} />
      {list.items.length === 0 ? (
        <div className="grid place-items-center rounded-2xl border border-dashed bg-card px-6 py-12 text-center">
          <p className="font-bold">{filtering ? "No encontramos productos con esos filtros." : "Todavía no registraste prendas."}</p>
          {!filtering && (
            <Button asChild size="lg" className="mt-4 h-11">
              <Link href="/dashboard/productos/nuevo">Registrar la primera prenda</Link>
            </Button>
          )}
        </div>
      ) : (
        <>
          <InventoryResults
            items={list.items}
            initialView={inventoryView(jar.get(INVENTORY_VIEW_COOKIE)?.value)}
            store={{ name: store.name, slug: store.slug }}
          />
          <Pagination basePath="/dashboard/productos" params={params} page={list.page} totalPages={list.totalPages} total={list.total} noun="productos" />
        </>
      )}
      <Link href="/dashboard/productos/categorias" className="mt-4 inline-flex items-center gap-2 justify-self-start text-sm font-semibold text-primary">
        <Tags className="size-4" aria-hidden="true" /> Administrar categorías
      </Link>
    </div>
  );
}
