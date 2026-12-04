import { HttpStatus, Injectable } from '@nestjs/common';
import { CategoriesService } from '../catalog/categories.service.js';
import { AppError } from '../common/app-error.js';
import { cleanText } from '../common/text.js';
import { assertDemoQuota } from '../demo/demo-quota.js';
import { Prisma } from '../generated/prisma/client.js';
import { ImagesService } from '../images/images.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { EntitlementsService } from '../subscriptions/entitlements.service.js';
import type { CreateProductDto, ListProductsQueryDto, UpdateProductDto } from './dto.js';
import { duplicateVariant, invalidPrice, mapWriteError, productNotFound } from './product-errors.js';
import { buildProductWhere, DETAIL_INCLUDE, LIST_INCLUDE, productOrderBy } from './product-query.js';
import { findDuplicateVariant, isPositiveMoney } from './product-rules.js';
import { uniqueProductSlug } from './product-slug.js';
import { attachImages, createVariants, detachRemovedImages, linkAnalysis, lockAndCheckProductLimit, lockProduct, nextProductSku } from './product-tx.js';
import { productUpdateData, updateVariants } from './product-update.js';
import { filterOptions } from './filter-options.js';
import { toDetail, toListItem } from './product-views.js';

@Injectable()
export class ProductsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly entitlements: EntitlementsService,
    private readonly categories: CategoriesService,
    private readonly images: ImagesService,
  ) {}

  buildWhere(tenantId: string, q: ListProductsQueryDto): Prisma.ProductWhereInput {
    return buildProductWhere(tenantId, q, this.prisma.product.fields.lowStockThreshold);
  }

  orderBy(sort: ListProductsQueryDto['sort']) {
    return productOrderBy(sort);
  }

  async filterOptions(tenantId: string) {
    const rows = await this.prisma.product.findMany({
      where: { tenantId, status: 'ACTIVE' },
      select: { color: true, brand: true, variants: { select: { size: true, color: true } } },
    });
    return filterOptions(rows);
  }

  async list(tenantId: string, q: ListProductsQueryDto) {
    const page = q.page ?? 1;
    const pageSize = q.pageSize ?? 20;
    const where = this.buildWhere(tenantId, q);
    const [total, rows] = await this.prisma.$transaction([
      this.prisma.product.count({ where }),
      this.prisma.product.findMany({ where, include: LIST_INCLUDE, orderBy: productOrderBy(q.sort), skip: (page - 1) * pageSize, take: pageSize }),
    ]);
    const items = await Promise.all(rows.map((r) => toListItem(r, (img) => this.images.toView(img))));
    return { items, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
  }

  async get(tenantId: string, id: string) {
    const product = await this.prisma.product.findFirst({ where: { id, tenantId, status: 'ACTIVE' }, include: DETAIL_INCLUDE });
    if (!product) throw productNotFound();
    return toDetail(product, (img) => this.images.toView(img));
  }

  async create(tenantId: string, userId: string, dto: CreateProductDto) {
    if (!isPositiveMoney(dto.salePrice)) throw invalidPrice();
    if (findDuplicateVariant(dto.variants) >= 0) throw duplicateVariant();
    if (dto.id) {
      const existing = await this.prisma.product.findUnique({ where: { id: dto.id }, select: { tenantId: true } });
      if (existing && existing.tenantId !== tenantId) throw productNotFound();
      if (existing) return this.get(tenantId, dto.id);
    }
    const ent = await this.entitlements.assertOperational(tenantId);

    let productId: string;
    try {
      productId = await this.prisma.$transaction(async (tx) => {
        await lockAndCheckProductLimit(tx, tenantId, ent.limits.products.limit, ent.plan.name);
        await assertDemoQuota(tx, tenantId, 'products');
        const store = await tx.store.findFirst({ where: { tenantId }, orderBy: { createdAt: 'asc' }, select: { id: true } });
        if (!store) throw new AppError(HttpStatus.NOT_FOUND, 'STORE_NOT_FOUND', 'No se encontró la tienda.');
        const categoryId = await this.categories.resolve(tx, dto.categoryId);
        const tagIds = await this.categories.resolveTags(tx, tenantId, dto.tags ?? []);
        const sku = dto.sku ?? (await nextProductSku(tx, tenantId));
        const product = await tx.product.create({
          data: {
            ...(dto.id ? { id: dto.id } : {}),
            tenantId,
            storeId: store.id,
            categoryId,
            createdById: userId,
            sku,
            slug: await uniqueProductSlug(tx, tenantId, dto.name, sku),
            name: cleanText(dto.name),
            description: dto.description ?? null,
            garmentType: dto.garmentType ?? null,
            color: dto.color ?? null,
            secondaryColors: (dto.secondaryColors ?? []).map(cleanText).filter(Boolean),
            style: dto.style ?? null,
            brand: dto.brand ?? null,
            salePrice: dto.salePrice,
            purchasePrice: dto.purchasePrice ?? null,
            lowStockThreshold: dto.lowStockThreshold ?? 2,
            totalStock: dto.variants.reduce((sum, v) => sum + v.quantity, 0),
            tags: { create: tagIds.map((tagId) => ({ tagId })) },
          },
          select: { id: true },
        });
        await createVariants(tx, tenantId, userId, product.id, sku, dto.variants, 0);
        await attachImages(tx, tenantId, product.id, dto.imageIds ?? [], dto.primaryImageId);
        if (dto.aiAnalysisId) await linkAnalysis(tx, tenantId, product.id, dto.aiAnalysisId);
        return product.id;
      });
    } catch (error) {
      if (dto.id && error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        const saved = await this.prisma.product.findFirst({ where: { id: dto.id, tenantId }, select: { id: true } });
        if (saved) return this.get(tenantId, saved.id);
      }
      throw mapWriteError(error);
    }
    return this.get(tenantId, productId);
  }

  async update(tenantId: string, userId: string, id: string, dto: UpdateProductDto) {
    if (dto.salePrice !== undefined && !isPositiveMoney(dto.salePrice)) throw invalidPrice();
    await this.entitlements.assertOperational(tenantId);
    let removedKeys: string[] = [];
    try {
      removedKeys = await this.prisma.$transaction(async (tx) => {
        const product = await lockProduct(tx, tenantId, id);
        await tx.product.update({ where: { id }, data: await productUpdateData(tx, tenantId, dto, this.categories) });
        await updateVariants(tx, tenantId, userId, product, dto);
        if (!dto.images) return [];
        const discarded = await detachRemovedImages(tx, id, dto.images.imageIds);
        await attachImages(tx, tenantId, id, dto.images.imageIds, dto.images.primaryImageId);
        return discarded;
      });
    } catch (error) {
      throw mapWriteError(error);
    }
    await this.images.removeObjects(removedKeys);
    return this.get(tenantId, id);
  }

  async remove(tenantId: string, userId: string, id: string) {
    await this.entitlements.assertOperational(tenantId);
    await this.prisma.$transaction(async (tx) => {
      await lockProduct(tx, tenantId, id);
      await tx.$executeRaw`
        UPDATE products
        SET status = 'DELETED', deleted_at = now(), deleted_by_id = ${userId}::uuid, catalog_published = false,
            sku = left(sku, 30) || '~' || left(id::text, 8), slug = left(slug, 120) || '-borrado-' || left(id::text, 8)
        WHERE id = ${id}::uuid AND tenant_id = ${tenantId}::uuid`;
    });
  }
}
