import { Injectable, Logger } from '@nestjs/common';
import type { EmailStatus } from '../generated/prisma/enums.js';
import type { PushClientConfig } from '../integrations/integration-config.js';
import { IntegrationConfigService } from '../integrations/integration-config.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { accessToken, type PushMessage, sendToToken } from './fcm-client.js';

@Injectable()
export class PushService {
  private readonly logger = new Logger(PushService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly integrations: IntegrationConfigService,
  ) {}

  isConfigured(): boolean {
    return this.integrations.snapshot().push !== null;
  }

  async clientConfig(): Promise<PushClientConfig | null> {
    return (await this.integrations.fresh()).push?.client ?? null;
  }

  async register(userId: string, token: string, userAgent: string | null): Promise<void> {
    const agent = userAgent?.slice(0, 300) ?? null;
    await this.prisma.pushDevice.upsert({
      where: { token },
      create: { userId, token, userAgent: agent },
      update: { userId, userAgent: agent, lastSeenAt: new Date() },
    });
  }

  async unregister(userId: string, token: string): Promise<void> {
    await this.prisma.pushDevice.deleteMany({ where: { userId, token } });
  }

  async deliver(userIds: string[], message: PushMessage): Promise<EmailStatus> {
    const cfg = (await this.integrations.fresh()).push;
    if (!cfg || userIds.length === 0) return 'SKIPPED';
    const devices = await this.prisma.pushDevice.findMany({ where: { userId: { in: userIds } }, select: { id: true, token: true } });
    if (devices.length === 0) return 'SKIPPED';
    const bearer = await accessToken(cfg.serviceAccount);
    const stale: string[] = [];
    let sent = 0;
    for (const d of devices) {
      const { outcome, status } = await sendToToken(cfg.client.projectId, bearer, d.token, message);
      if (outcome === 'sent') sent++;
      else if (outcome === 'invalid-token') stale.push(d.id);
      else this.logger.warn(`Push delivery failed with HTTP ${status}.`);
    }
    if (stale.length) await this.prisma.pushDevice.deleteMany({ where: { id: { in: stale } } });
    if (sent > 0) return 'SENT';
    return stale.length === devices.length ? 'SKIPPED' : 'FAILED';
  }
}
