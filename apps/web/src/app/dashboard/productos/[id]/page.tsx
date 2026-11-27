import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogPublishRow } from "@/components/catalog-admin/catalog-publish-row";
import { SuccessNotice } from "@/components/common/success-notice";
import { RecentMovements } from "@/components/inventory/recent-movements";
import { DeleteProductButton } from "@/components/products/delete-product-button";
import { ProductGallery } from "@/components/products/product-gallery";
import { ProductSummary } from "@/components/products/product-summary";
import { VariantStockList } from "@/components/products/variant-stock-list";
import { getDashboardContext, getProduct } from "@/lib/dal";
import { getMovements } from "@/services/inventory";

export const metadata: Metadata = { title: "Producto" };

export const instant = false;

const NOTICES: Record<string, string> = {
  nuevo: "Prenda registrada. Ya aparece en tu inventario.",
  guardado: "Cambios guardados.",
};

export default async function ProductDetailPage({ params, searchParams }: PageProps<"/dashboard/productos/[id]">) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const [{ me, subscription }, product] = await Promise.all([getDashboardContext(), getProduct(id)]);
  if (!product) notFound();
  const movements = await getMovements({ productId: product.id }, 10);
  const canAdmin = me.membership.role === "OWNER" || me.membership.role === "ADMIN";
  const notice = Object.keys(NOTICES).find((key) => query[key] === "1");

  return (
    <div className="grid gap-5">
      {notice && <SuccessNotice text={NOTICES[notice]!} />}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <ProductGallery product={product} />
        <ProductSummary
          product={product}
          actions={canAdmin && subscription.isOperational && <DeleteProductButton productId={product.id} name={product.name} />}
        >
          {canAdmin && <CatalogPublishRow id={product.id} published={product.catalogPublished} enabled={subscription.features.onlineCatalog} />}
        </ProductSummary>
      </div>
      <VariantStockList variants={product.variants} canOperate={subscription.isOperational} canAdjust={canAdmin} />
      <RecentMovements productId={product.id} movements={movements} />
    </div>
  );
}
