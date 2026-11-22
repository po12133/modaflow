import { HttpStatus, Injectable } from '@nestjs/common';
import { AppError } from '../common/app-error.js';
import { normalizeKey, uniqueTags } from '../common/text.js';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

type Tx = Prisma.TransactionClient;

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(tenantId: string) {
    const rows = await this.prisma.category.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      select: {
        id: true,
        name: true,
        sortOrder: true,
        _count: { select: { products: { where: { tenantId, status: 'ACTIVE' } } } },
      },
    });
    return rows.map((r) => ({ id: r.id, name: r.name, sortOrder: r.sortOrder, productCount: r._count.products }));
  }

  async resolve(tx: Tx, categoryId: string | null | undefined): Promise<string | null> {
    if (!categoryId) return null;
    const found = await tx.category.findUnique({ where: { id: categoryId }, select: { id: true } });
    if (!found) throw new AppError(HttpStatus.NOT_FOUND, 'CATEGORY_NOT_FOUND', 'No se encontró la categoría.');
    return found.id;
  }

  /** Upserts tags by normalized name and returns their ids (input order, no duplicates). */
  async resolveTags(tx: Tx, tenantId: string, names: string[]): Promise<string[]> {
    const tags = uniqueTags(names);
    if (tags.length === 0) return [];
    await tx.tag.createMany({
      data: tags.map((name) => ({ tenantId, name, normalizedName: normalizeKey(name) })),
      skipDuplicates: true,
    });
    const rows = await tx.tag.findMany({
      where: { tenantId, normalizedName: { in: tags.map(normalizeKey) } },
      select: { id: true, normalizedName: true },
    });
    const byKey = new Map(rows.map((r) => [r.normalizedName, r.id]));
    return tags.map((t) => byKey.get(normalizeKey(t))).filter((id): id is string => Boolean(id));
  }

  async searchTags(tenantId: string, search: string | undefined) {
    const key = search ? normalizeKey(search) : '';
    return this.prisma.tag.findMany({
      where: { tenantId, ...(key ? { normalizedName: { contains: key } } : {}) },
      orderBy: { name: 'asc' },
      take: 20,
      select: { id: true, name: true },
    });
  }
}
