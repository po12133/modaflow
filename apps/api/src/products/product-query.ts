import { cleanText, normalizeKey } from '../common/text.js';
import type { Prisma } from '../generated/prisma/client.js';
import type { ListProductsQueryDto } from './dto.js';

export const DETAIL_INCLUDE = {
  category: { select: { id: true, name: true } },
  tags: { select: { tag: { select: { name: true } } }, orderBy: { tag: { name: 'asc' } } },
  variants: { orderBy: [{ createdAt: 'asc' }, { sku: 'asc' }] },
  images: { orderBy: { position: 'asc' } },
  createdBy: { select: { name: true } },
} satisfies Prisma.ProductInclude;

export type ProductWithDetail = Prisma.ProductGetPayload<{ include: typeof DETAIL_INCLUDE }>;

export const LIST_INCLUDE = {
  category: { select: { id: true, name: true } },
  variants: { select: { size: true, color: true, stock: true }, orderBy: { createdAt: 'asc' } },
  images: { where: { isPrimary: true }, take: 1 },
} satisfies Prisma.ProductInclude;

export type ProductListRow = Prisma.ProductGetPayload<{ include: typeof LIST_INCLUDE }>;

export type LowStockField = Prisma.FieldRef<'Product', 'Int'>;

export function buildProductWhere(tenantId: string, q: ListProductsQueryDto, lowStockField: LowStockField): Prisma.ProductWhereInput {
  const and: Prisma.ProductWhereInput[] = [];
  const search = q.search ? cleanText(q.search) : '';
  if (search) {
    const key = normalizeKey(search);
    and.push({
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { sku: { contains: search, mode: 'insensitive' } },
        { garmentType: { contains: search, mode: 'insensitive' } },
        { brand: { contains: search, mode: 'insensitive' } },
        { category: { name: { contains: search, mode: 'insensitive' } } },
        { variants: { some: { sku: { contains: search, mode: 'insensitive' } } } },
        { tags: { some: { tag: { normalizedName: { contains: key } } } } },
      ],
    });
  }
  if (q.color) {
    const color = cleanText(q.color);
    and.push({
      OR: [{ color: { equals: color, mode: 'insensitive' } }, { variants: { some: { color: { equals: color, mode: 'insensitive' } } } }],
    });
  }
  if (q.brand) {
    and.push({ brand: { equals: cleanText(q.brand), mode: 'insensitive' } });
  }
  if (q.size) {
    and.push({ variants: { some: { size: { equals: cleanText(q.size), mode: 'insensitive' } } } });
  }
  switch (q.availability) {
    case 'in_stock':
      and.push({ totalStock: { gt: 0 } });
      break;
    case 'out_of_stock':
      and.push({ totalStock: 0 });
      break;
    case 'low_stock':
      and.push({
        lowStockThreshold: { gt: 0 },
        totalStock: { gt: 0, lte: lowStockField },
      });
      break;
  }
  return {
    tenantId,
    status: 'ACTIVE',
    ...(q.categoryId ? { categoryId: q.categoryId } : {}),
    ...(and.length ? { AND: and } : {}),
  };
}

export function productOrderBy(sort: ListProductsQueryDto['sort']): Prisma.ProductOrderByWithRelationInput[] {
  switch (sort) {
    case 'oldest':
      return [{ createdAt: 'asc' }, { id: 'asc' }];
    case 'price_asc':
      return [{ salePrice: 'asc' }, { createdAt: 'desc' }];
    case 'price_desc':
      return [{ salePrice: 'desc' }, { createdAt: 'desc' }];
    case 'name':
      return [{ name: 'asc' }, { id: 'asc' }];
    default:
      return [{ createdAt: 'desc' }, { id: 'desc' }];
  }
}
