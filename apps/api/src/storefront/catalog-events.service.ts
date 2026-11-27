import { Injectable } from '@nestjs/common';
import { deviceOf, isBot, trafficSource } from '../analytics/visit-rules.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CatalogEventDto } from './dto/catalog-event.dto.js';
import { StorefrontAccessService } from './storefront-access.service.js';

@Injectable()
export class CatalogEventsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly access: StorefrontAccessService,
  ) {}

  /** Best effort: unavailable catalogs, bots and unknown products are ignored instead of failing the visitor's page. */
  async record(slug: string, dto: CatalogEventDto, userAgent: string | undefined): Promise<void> {
    if (isBot(userAgent)) return;
    const store = await this.access.resolvePublic(slug).catch(() => null);
    if (!store) return;
    const product = dto.productSlug
      ? await this.prisma.product.findFirst({ where: { tenantId: store.tenantId, slug: dto.productSlug }, select: { id: true } })
      : null;
    if (dto.type === 'PRODUCT_VIEW' && !product) return;
    await this.prisma.catalogEvent.create({
      data: {
        tenantId: store.tenantId,
        type: dto.type,
        productId: product?.id ?? null,
        visitorId: dto.visitorId,
        source: trafficSource(dto.referrer, dto.utmSource, null),
        device: deviceOf(userAgent),
      },
    });
  }
}
