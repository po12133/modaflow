import type { ImageView } from '../images/images.service.js';
import { moneyToFixed, stockStatus } from './product-rules.js';
import type { ProductListRow, ProductWithDetail } from './product-query.js';

type ToView = (image: ProductListRow['images'][number]) => Promise<ImageView>;

export async function toListItem(p: ProductListRow, toView: ToView) {
  const primary = p.images[0];
  const sizes = [...new Set(p.variants.map((v) => v.size).filter((s): s is string => Boolean(s)))];
  return {
    id: p.id,
    sku: p.sku,
    slug: p.slug,
    catalogPublished: p.catalogPublished,
    name: p.name,
    color: p.color,
    garmentType: p.garmentType,
    category: p.category,
    salePrice: moneyToFixed(p.salePrice)!,
    totalStock: p.totalStock,
    lowStockThreshold: p.lowStockThreshold,
    stockStatus: stockStatus(p.totalStock, p.lowStockThreshold),
    status: p.status,
    sizes,
    variantCount: p.variants.length,
    image: primary ? await toView(primary) : null,
    createdAt: p.createdAt,
  };
}

export async function toDetail(p: ProductWithDetail, toView: ToView) {
  return {
    id: p.id,
    sku: p.sku,
    slug: p.slug,
    catalogPublished: p.catalogPublished,
    name: p.name,
    description: p.description,
    garmentType: p.garmentType,
    color: p.color,
    secondaryColors: p.secondaryColors,
    style: p.style,
    brand: p.brand,
    category: p.category,
    tags: p.tags.map((t) => t.tag.name),
    salePrice: moneyToFixed(p.salePrice)!,
    purchasePrice: moneyToFixed(p.purchasePrice),
    lowStockThreshold: p.lowStockThreshold,
    totalStock: p.totalStock,
    stockStatus: stockStatus(p.totalStock, p.lowStockThreshold),
    status: p.status,
    variants: p.variants.map((v) => ({ id: v.id, sku: v.sku, size: v.size, color: v.color, stock: v.stock })),
    images: await Promise.all(p.images.map((img) => toView(img))),
    aiAssisted: p.aiAnalysisId !== null,
    createdBy: p.createdBy.name,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
}
