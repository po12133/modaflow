import { HttpStatus, Injectable } from '@nestjs/common';
import { AppError } from '../common/app-error.js';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { StoreDto, UpdateStoreDto } from './dto.js';
import { slugForName, slugRace } from './store-address.js';
import { PLATFORM_PRIMARY_COLOR, PLATFORM_SECONDARY_COLOR } from './store-fields.js';

export const STORE_SELECT = {
  id: true,
  name: true,
  slug: true,
  publicCode: true,
  description: true,
  whatsapp: true,
  city: true,
  address: true,
  locationUrl: true,
  primaryColor: true,
  timezone: true,
  logoUrl: true,
  updatedAt: true,
} as const;

/** All queries are scoped by the tenant resolved from the user's membership. */
@Injectable()
export class StoresService {
  constructor(private readonly prisma: PrismaService) {}

  async getCurrent(tenantId: string): Promise<StoreDto> {
    const store = await this.prisma.store.findFirst({
      where: { tenantId },
      orderBy: { createdAt: 'asc' },
      select: { ...STORE_SELECT, catalogSettings: { select: { secondaryColor: true } } },
    });
    if (!store) throw new AppError(HttpStatus.NOT_FOUND, 'STORE_NOT_FOUND', 'No se encontró la tienda.');
    const { catalogSettings, ...rest } = store;
    return { ...rest, secondaryColor: catalogSettings?.secondaryColor ?? PLATFORM_SECONDARY_COLOR };
  }

  async updateCurrent(tenantId: string, dto: UpdateStoreDto): Promise<StoreDto> {
    const current = await this.getCurrent(tenantId);
    const slug = await slugForName(this.prisma, dto.name, current);
    // updateMany with tenantId in the filter: the write itself is tenant-scoped.
    const result = await this.prisma.store
      .updateMany({
        where: { id: current.id, tenantId },
        data: {
          name: dto.name,
          slug,
          description: dto.description ?? null,
          whatsapp: dto.whatsapp,
          city: dto.city ?? null,
          address: dto.address ?? null,
          locationUrl: dto.locationUrl ?? null,
          primaryColor: dto.primaryColor ?? PLATFORM_PRIMARY_COLOR,
          ...(dto.timezone ? { timezone: dto.timezone } : {}),
        },
      })
      .catch((error: unknown) => {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') throw slugRace();
        throw error;
      });
    if (result.count === 0) throw new AppError(HttpStatus.NOT_FOUND, 'STORE_NOT_FOUND', 'No se encontró la tienda.');
    const secondaryColor = dto.secondaryColor ?? PLATFORM_SECONDARY_COLOR;
    await this.prisma.catalogSettings.upsert({
      where: { storeId: current.id },
      create: { tenantId, storeId: current.id, secondaryColor },
      update: { secondaryColor },
    });
    return this.getCurrent(tenantId);
  }
}
