import { HttpStatus } from '@nestjs/common';
import { AppError } from '../common/app-error.js';
import type { Prisma } from '../generated/prisma/client.js';
import type { VariantInputDto } from './dto.js';
import { productLimitReached, productNotFound } from './product-errors.js';
import { formatProductSku, variantSkuSuffix } from './product-rules.js';

type Tx = Prisma.TransactionClient;

export async function lockAndCheckProductLimit(tx: Tx, tenantId: string, max: number, planName: string) {
  await tx.$queryRaw`SELECT id FROM subscriptions WHERE tenant_id = ${tenantId}::uuid FOR UPDATE`;
  const active = await tx.product.count({ where: { tenantId, status: 'ACTIVE' } });
  if (active >= max) throw productLimitReached(max, active, planName);
}

export async function lockProduct(tx: Tx, tenantId: string, id: string) {
  const rows = await tx.$queryRaw<{ id: string; sku: string; status: 'ACTIVE' | 'DELETED' }[]>`
    SELECT id, sku, status FROM products WHERE id = ${id}::uuid AND tenant_id = ${tenantId}::uuid FOR UPDATE`;
  const product = rows[0];
  if (!product || product.status === 'DELETED') throw productNotFound();
  return product;
}

export async function nextProductSku(tx: Tx, tenantId: string): Promise<string> {
  for (let attempt = 0; attempt < 20; attempt++) {
    const rows = await tx.$queryRaw<{ product_seq: number }[]>`
      UPDATE tenants SET product_seq = product_seq + 1 WHERE id = ${tenantId}::uuid RETURNING product_seq`;
    const sku = formatProductSku(rows[0]!.product_seq);
    const taken = await tx.product.findUnique({ where: { tenantId_sku: { tenantId, sku } }, select: { id: true } });
    if (!taken) return sku;
  }
  throw new Error('Could not generate a free product SKU');
}

async function freeVariantSku(tx: Tx, tenantId: string, base: string): Promise<string> {
  let candidate = base.slice(0, 48);
  for (let n = 2; n < 100; n++) {
    const taken = await tx.productVariant.findUnique({ where: { tenantId_sku: { tenantId, sku: candidate } }, select: { id: true } });
    if (!taken) return candidate;
    candidate = `${base.slice(0, 44)}-${n}`;
  }
  throw new Error('Could not generate a free variant SKU');
}

export async function createVariants(
  tx: Tx,
  tenantId: string,
  userId: string,
  productId: string,
  productSku: string,
  variants: VariantInputDto[],
  existingCount: number,
): Promise<number> {
  const single = existingCount === 0 && variants.length === 1 && !variants[0]!.size && !variants[0]!.color;
  let units = 0;
  for (let i = 0; i < variants.length; i++) {
    const v = variants[i]!;
    const sku =
      v.sku ?? (await freeVariantSku(tx, tenantId, single ? productSku : `${productSku}-${variantSkuSuffix(v.size, v.color) || existingCount + i + 1}`));
    const variant = await tx.productVariant.create({
      data: { tenantId, productId, sku, size: v.size ?? null, color: v.color ?? null, stock: v.quantity },
      select: { id: true },
    });
    if (v.quantity > 0) {
      await tx.inventoryMovement.create({
        data: {
          tenantId,
          productId,
          variantId: variant.id,
          userId,
          type: 'INITIAL',
          quantity: v.quantity,
          stockBefore: 0,
          stockAfter: v.quantity,
          reason: 'Registro de la prenda',
        },
      });
    }
    units += v.quantity;
  }
  return units;
}

export async function attachImages(tx: Tx, tenantId: string, productId: string, imageIds: string[], primaryImageId?: string) {
  const ids = [...new Set(imageIds)];
  if (ids.length === 0) return;
  const prefix = `tenants/${tenantId}/products/${productId}/`;
  const found = await tx.productImage.findMany({
    where: { id: { in: ids }, tenantId, storageKey: { startsWith: prefix }, OR: [{ productId: null }, { productId }] },
    select: { id: true },
  });
  if (found.length !== ids.length) {
    throw new AppError(HttpStatus.NOT_FOUND, 'IMAGE_NOT_FOUND', 'Una de las fotos ya no está disponible. Vuelve a subirla.');
  }
  const primary = primaryImageId && ids.includes(primaryImageId) ? primaryImageId : ids[0];
  await tx.productImage.updateMany({ where: { productId }, data: { isPrimary: false } });
  for (let i = 0; i < ids.length; i++) {
    await tx.productImage.update({
      where: { id: ids[i] },
      data: { productId, position: i, isPrimary: ids[i] === primary },
    });
  }
}

export async function linkAnalysis(tx: Tx, tenantId: string, productId: string, analysisId: string) {
  const analysis = await tx.aiAnalysis.findFirst({
    where: { id: analysisId, tenantId, status: 'SUCCEEDED', product: null },
    select: { id: true },
  });
  if (analysis) await tx.product.update({ where: { id: productId }, data: { aiAnalysisId: analysis.id } });
}

export async function detachRemovedImages(tx: Tx, productId: string, keepIds: string[]): Promise<string[]> {
  const current = await tx.productImage.findMany({ where: { productId }, select: { id: true, storageKey: true, aiScanned: true } });
  const removed = current.filter((img) => !keepIds.includes(img.id));
  const kept = removed.filter((img) => img.aiScanned);
  const discarded = removed.filter((img) => !img.aiScanned);
  if (kept.length) await tx.productImage.updateMany({ where: { id: { in: kept.map((r) => r.id) } }, data: { productId: null, isPrimary: false } });
  if (discarded.length) await tx.productImage.deleteMany({ where: { id: { in: discarded.map((r) => r.id) } } });
  return discarded.map((r) => r.storageKey);
}
