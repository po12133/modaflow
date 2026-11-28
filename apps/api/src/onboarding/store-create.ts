import type { Prisma } from '../generated/prisma/client.js';
import { STORE_SELECT } from '../stores/stores.service.js';
import type { StoreFieldsDto } from '../stores/dto.js';
import { freeStoreSlug, newPublicCode } from '../stores/store-address.js';
import { PLATFORM_PRIMARY_COLOR, PLATFORM_SECONDARY_COLOR } from '../stores/store-fields.js';

export async function createStore(tx: Prisma.TransactionClient, tenantId: string, dto: StoreFieldsDto) {
  const store = await tx.store.create({
    data: {
      tenantId,
      slug: await freeStoreSlug(tx, dto.name),
      publicCode: newPublicCode(),
      name: dto.name,
      description: dto.description ?? null,
      whatsapp: dto.whatsapp,
      city: dto.city ?? null,
      address: dto.address ?? null,
      locationUrl: dto.locationUrl ?? null,
      primaryColor: dto.primaryColor ?? PLATFORM_PRIMARY_COLOR,
    },
    select: STORE_SELECT,
  });
  const secondaryColor = dto.secondaryColor ?? PLATFORM_SECONDARY_COLOR;
  await tx.catalogSettings.create({ data: { tenantId, storeId: store.id, secondaryColor } });
  return { ...store, secondaryColor };
}
