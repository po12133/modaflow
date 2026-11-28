import { HttpStatus } from '@nestjs/common';
import type { CategoriesService } from '../catalog/categories.service.js';
import { AppError } from '../common/app-error.js';
import { cleanText } from '../common/text.js';
import type { Prisma } from '../generated/prisma/client.js';
import type { UpdateProductDto } from './dto.js';
import { duplicateVariant } from './product-errors.js';
import { findDuplicateVariant } from './product-rules.js';
import { createVariants } from './product-tx.js';

type Tx = Prisma.TransactionClient;

const PLAIN_FIELDS = ['description', 'garmentType', 'color', 'style', 'brand', 'salePrice', 'purchasePrice', 'lowStockThreshold', 'sku'] as const;

export async function productUpdateData(tx: Tx, tenantId: string, dto: UpdateProductDto, categories: CategoriesService): Promise<Prisma.ProductUpdateInput> {
  const data: Prisma.ProductUpdateInput = {};
  for (const field of PLAIN_FIELDS) {
    if (dto[field] !== undefined) Object.assign(data, { [field]: dto[field] });
  }
  if (dto.name !== undefined) data.name = cleanText(dto.name);
  if (dto.secondaryColors !== undefined) data.secondaryColors = dto.secondaryColors.map(cleanText).filter(Boolean);
  if (dto.categoryId !== undefined) {
    const categoryId = await categories.resolve(tx, dto.categoryId);
    data.category = categoryId ? { connect: { id: categoryId } } : { disconnect: true };
  }
  if (dto.tags !== undefined) {
    const tagIds = await categories.resolveTags(tx, tenantId, dto.tags);
    data.tags = { deleteMany: {}, create: tagIds.map((tagId) => ({ tagId })) };
  }
  return data;
}

async function assertNoDuplicates(tx: Tx, productId: string, extra: { size?: string | null; color?: string | null }[] = []) {
  const all = await tx.productVariant.findMany({ where: { productId }, select: { size: true, color: true } });
  if (findDuplicateVariant([...all, ...extra]) >= 0) throw duplicateVariant();
}

export async function updateVariants(tx: Tx, tenantId: string, userId: string, product: { id: string; sku: string }, dto: UpdateProductDto) {
  const existing = await tx.productVariant.findMany({ where: { productId: product.id }, select: { id: true } });
  for (const v of dto.variantsUpdate ?? []) {
    if (!existing.some((e) => e.id === v.id)) throw new AppError(HttpStatus.NOT_FOUND, 'VARIANT_NOT_FOUND', 'No se encontró la variante.');
    const patch: Prisma.ProductVariantUpdateInput = {};
    if (v.size !== undefined) patch.size = v.size;
    if (v.color !== undefined) patch.color = v.color;
    if (v.sku !== undefined) patch.sku = v.sku;
    await tx.productVariant.update({ where: { id: v.id }, data: patch });
  }
  if (dto.variantsAdd?.length) {
    await assertNoDuplicates(tx, product.id, dto.variantsAdd);
    const added = await createVariants(tx, tenantId, userId, product.id, product.sku, dto.variantsAdd, existing.length);
    if (added > 0) await tx.product.update({ where: { id: product.id }, data: { totalStock: { increment: added } } });
  }
  if (dto.variantsUpdate?.length) await assertNoDuplicates(tx, product.id);
}
