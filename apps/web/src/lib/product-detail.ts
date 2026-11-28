import { formatDate, formatMoney } from "@modaflow/ui/lib/format";
import type { ProductDetail } from "@/types";

export function unitMargin(product: Pick<ProductDetail, "salePrice" | "purchasePrice">): number | null {
  if (!product.purchasePrice || Number(product.purchasePrice) <= 0) return null;
  return Number(product.salePrice) - Number(product.purchasePrice);
}

export function productFacts(product: ProductDetail): [string, string][] {
  const margin = unitMargin(product);
  return [
    ["Categoría", product.category?.name ?? "—"],
    ["Tipo", product.garmentType ?? "—"],
    ["Color", [product.color, ...product.secondaryColors].filter(Boolean).join(", ") || "—"],
    ["Marca", product.brand ?? "—"],
    ["Estilo", product.style ?? "—"],
    ["Precio de compra", product.purchasePrice ? formatMoney(product.purchasePrice) : "—"],
    ["Ganancia estimada", margin !== null ? `${formatMoney(margin.toFixed(2))} por unidad` : "—"],
    ["Registrada", `${formatDate(product.createdAt)} · ${product.createdBy}`],
    ["Aviso de stock bajo", product.lowStockThreshold > 0 ? `≤ ${product.lowStockThreshold} unidades` : "Sin aviso"],
  ];
}
