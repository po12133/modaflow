import type { Metadata } from "next";
import { Pagination } from "@modaflow/ui/components/pagination";
import { PageHeader } from "@/components/dashboard/common";
import { InventoryKpis } from "@/components/inventory/inventory-kpis";
import { InventoryList } from "@/components/inventory/inventory-list";
import { InventoryTabs } from "@/components/products/inventory-tabs";
import { NewProductButton } from "@/components/products/new-product-button";
import { type FilterValues, ProductFilters } from "@/components/products/product-filters";
import { INVENTORY_FILTER_KEYS } from "@/config/filters";
import { getCategories, getDashboardContext } from "@/lib/dal";
import { pickParams } from "@/lib/query";
import { getInventory } from "@/services/inventory";

export const metadata: Metadata = { title: "Stock" };

export const instant = false;

export default async function InventoryPage({ searchParams }: PageProps<"/dashboard/inventario">) {
  const params = pickParams(await searchParams, INVENTORY_FILTER_KEYS);
  const [{ me, subscription }, categories, inv] = await Promise.all([getDashboardContext(), getCategories(), getInventory(params)]);
  const canAdmin = me.membership.role === "OWNER" || me.membership.role === "ADMIN";

  return (
    <div className="grid gap-1">
      <PageHeader title="Inventario" description="Existencias reales por prenda y talla." action={<NewProductButton />} />
      <InventoryTabs />
      <InventoryKpis summary={inv.summary} active={params.availability} />
      <ProductFilters values={params as FilterValues} categories={categories} showSort={false} />
      <InventoryList items={inv.items} canOperate={subscription.isOperational} canAdjust={canAdmin} />
      <Pagination basePath="/dashboard/inventario" params={params} page={inv.page} totalPages={inv.totalPages} total={inv.total} noun="productos" />
    </div>
  );
}
