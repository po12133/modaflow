import { HttpStatus, Injectable } from '@nestjs/common';
import { AppError } from '../../common/app-error.js';
import { displayName, normalizeKey } from '../../common/text.js';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AuditService } from '../audit/audit.service.js';
import type { CreateCategoryDto, UpdateCategoryDto } from './dto.js';

const SELECT = { id: true, name: true, sortOrder: true, isActive: true, updatedAt: true } as const;

@Injectable()
export class AdminCategoriesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async list() {
    const [rows, usage] = await Promise.all([
      this.prisma.category.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }], select: SELECT }),
      this.prisma.$queryRaw<{ category_id: string; products: number; tenants: number }[]>`
        SELECT category_id, count(*)::int AS products, count(DISTINCT tenant_id)::int AS tenants
        FROM products WHERE status = 'ACTIVE' AND category_id IS NOT NULL GROUP BY category_id`,
    ]);
    const byId = new Map(usage.map((u) => [u.category_id, u]));
    return rows.map((r) => ({ ...r, products: byId.get(r.id)?.products ?? 0, tenants: byId.get(r.id)?.tenants ?? 0 }));
  }

  async create(dto: CreateCategoryDto, actorId: string, ip: string | null) {
    const name = displayName(dto.name);
    try {
      return await this.prisma.$transaction(async (tx) => {
        const row = await tx.category.create({
          data: { name, normalizedName: normalizeKey(name), ...(dto.sortOrder !== undefined && { sortOrder: dto.sortOrder }) },
          select: SELECT,
        });
        await this.audit.record(
          { actorId, action: 'CATEGORY_CREATED', entityType: 'Category', entityId: row.id, after: { name: row.name, sortOrder: row.sortOrder }, ip },
          tx,
        );
        return row;
      });
    } catch (error) {
      throw conflict(error, name);
    }
  }

  async update(id: string, dto: UpdateCategoryDto, actorId: string, ip: string | null) {
    const name = dto.name === undefined ? undefined : displayName(dto.name);
    try {
      return await this.prisma.$transaction(async (tx) => {
        const before = await tx.category.findUnique({ where: { id }, select: SELECT });
        if (!before) throw new AppError(HttpStatus.NOT_FOUND, 'CATEGORY_NOT_FOUND', 'No se encontró la categoría.');
        const data = {
          ...(name !== undefined && { name, normalizedName: normalizeKey(name) }),
          ...(dto.sortOrder !== undefined && { sortOrder: dto.sortOrder }),
          ...(dto.isActive !== undefined && { isActive: dto.isActive }),
        };
        const after = await tx.category.update({ where: { id }, data, select: SELECT });
        const keys = (['name', 'sortOrder', 'isActive'] as const).filter((k) => before[k] !== after[k]);
        if (keys.length) {
          await this.audit.record(
            { actorId, action: 'CATEGORY_UPDATED', entityType: 'Category', entityId: id, before: pick(before, keys), after: pick(after, keys), ip },
            tx,
          );
        }
        return after;
      });
    } catch (error) {
      throw conflict(error, name ?? '');
    }
  }

  async remove(id: string, actorId: string, ip: string | null) {
    return this.prisma.$transaction(async (tx) => {
      const before = await tx.category.findUnique({ where: { id }, select: SELECT });
      if (!before) throw new AppError(HttpStatus.NOT_FOUND, 'CATEGORY_NOT_FOUND', 'No se encontró la categoría.');
      const products = await tx.product.count({ where: { categoryId: id } });
      await tx.category.delete({ where: { id } });
      await this.audit.record(
        { actorId, action: 'CATEGORY_DELETED', entityType: 'Category', entityId: id, before: { name: before.name, sortOrder: before.sortOrder, products }, ip },
        tx,
      );
      return { id, products };
    });
  }
}

function pick<T extends object, K extends keyof T>(row: T, keys: readonly K[]): Record<string, unknown> {
  return Object.fromEntries(keys.map((k) => [k, row[k]]));
}

function conflict(error: unknown, name: string): unknown {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
    return new AppError(HttpStatus.CONFLICT, 'CATEGORY_EXISTS', `Ya existe la categoría "${name}".`);
  }
  return error;
}
