import { Injectable } from '@nestjs/common';
import { ImagesService } from '../images/images.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ProductsService } from '../products/products.service.js';
import type { PosProductsQueryDto } from './dto.js';

@Injectable()
export class PosProductsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly products: ProductsService,
    private readonly images: ImagesService,
  ) {}

  /** Active products for the POS, with sellable variants and stock (in-stock first unless asked). */
  async list(tenantId: string, q: PosProductsQueryDto) {
    const page = q.page ?? 1;
    const pageSize = q.pageSize ?? 24;
    const where = this.products.buildWhere(tenantId, {
      search: q.search,
      categoryId: q.categoryId,
      color: q.color,
      size: q.size,
      availability: q.includeOutOfStock ? 'all' : 'in_stock',
    });
    const [total, rows] = await this.prisma.$transaction([
      this.prisma.product.count({ where }),
      this.prisma.product.findMany({
        where,
        orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
        select: {
          id: true,
          name: true,
          sku: true,
          salePrice: true,
          totalStock: true,
          color: true,
          category: { select: { id: true, name: true } },
          images: { where: { isPrimary: true }, take: 1 },
          variants: { select: { id: true, sku: true, size: true, color: true, stock: true }, orderBy: { createdAt: 'asc' } },
        },
      }),
    ]);
    const items = await Promise.all(
      rows.map(async (p) => ({
        id: p.id,
        name: p.name,
        sku: p.sku,
        salePrice: p.salePrice.toFixed(2),
        totalStock: p.totalStock,
        color: p.color,
        category: p.category,
        image: p.images[0] ? await this.images.toView(p.images[0]) : null,
        variants: p.variants,
      })),
    );
    return { items, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
  }
}
