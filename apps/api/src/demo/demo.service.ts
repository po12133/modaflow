import { Injectable } from '@nestjs/common';
import type { DemoMode } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { demoModeOfUser } from './demo-lookup.js';

@Injectable()
export class DemoService {
  constructor(private readonly prisma: PrismaService) {}

  modeForUser(userId: string): Promise<DemoMode | null> {
    return demoModeOfUser(this.prisma, userId);
  }

  /** Owner of the live demo shop, or null when no demo is offered to visitors. */
  async liveOwner(): Promise<{ userId: string; tenantId: string } | null> {
    const membership = await this.prisma.tenantMembership.findFirst({
      where: { role: 'OWNER', tenant: { demoMode: 'LIVE' }, user: { status: 'ACTIVE' } },
      orderBy: { createdAt: 'asc' },
      select: { userId: true, tenantId: true },
    });
    return membership;
  }
}
