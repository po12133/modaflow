import { HttpStatus, Injectable, Logger } from '@nestjs/common';
import { AppError } from '../common/app-error.js';
import type { Notification, Prisma } from '../generated/prisma/client.js';
import type { EmailStatus, NotificationType } from '../generated/prisma/enums.js';
import { notificationKind } from '../mail/email-kinds.js';
import { MailService } from '../mail/mail.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { PushService } from '../push/push.service.js';
import { notificationTemplate, type TemplateData } from './notification-templates.js';

type Db = Prisma.TransactionClient | PrismaService;

export interface NotifyInput {
  audience: 'TENANT' | 'ADMIN';
  tenantId?: string | null;
  type: NotificationType;
  dedupeKey: string;
  data?: TemplateData;
}

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
    private readonly push: PushService,
  ) {}

  async notify(input: NotifyInput, db: Db = this.prisma): Promise<boolean> {
    const t = notificationTemplate(input.type, input.audience, input.data ?? {});
    const created = await db.notification.createMany({
      data: [
        {
          audience: input.audience,
          tenantId: input.tenantId ?? null,
          type: input.type,
          title: t.title,
          body: t.body,
          link: t.link,
          dedupeKey: input.dedupeKey,
          emailStatus: this.mail.isConfigured() ? 'PENDING' : 'SKIPPED',
          pushStatus: input.audience === 'TENANT' && this.push.isConfigured() ? 'PENDING' : 'NOT_APPLICABLE',
        },
      ],
      skipDuplicates: true,
    });
    return created.count === 1;
  }

  async deliverPending(): Promise<void> {
    const pending = await this.prisma.notification.findMany({
      where: { OR: [{ emailStatus: 'PENDING' }, { pushStatus: 'PENDING' }] },
      take: 50,
      orderBy: { createdAt: 'asc' },
    });
    for (const n of pending) {
      const recipients = await this.recipients(n.audience, n.tenantId);
      const [emailStatus, pushStatus] = await Promise.all([
        n.emailStatus === 'PENDING' ? this.sendEmail(n, recipients.emails) : undefined,
        n.pushStatus === 'PENDING' ? this.sendPush(n, recipients.userIds) : undefined,
      ]);
      await this.prisma.notification.update({ where: { id: n.id }, data: { ...(emailStatus && { emailStatus }), ...(pushStatus && { pushStatus }) } });
    }
  }

  private async sendEmail(n: Notification, emails: string[]): Promise<EmailStatus> {
    if (!this.mail.isConfigured()) return 'SKIPPED';
    try {
      const status = await this.mail.deliver({
        kind: notificationKind(n.type, n.audience),
        recipients: emails,
        subject: n.title,
        text: n.body,
        tenantId: n.tenantId,
        notificationId: n.id,
      });
      return status === 'SENT' || status === 'FAILED' ? status : 'SKIPPED';
    } catch (error) {
      this.logger.warn(`Notification email failed: ${String(error)}`);
      return 'FAILED';
    }
  }

  private async sendPush(n: Notification, userIds: string[]): Promise<EmailStatus> {
    try {
      return await this.push.deliver(userIds, { title: n.title, body: n.body, link: n.link });
    } catch (error) {
      this.logger.warn(`Notification push failed: ${String(error)}`);
      return 'FAILED';
    }
  }

  private async recipients(audience: 'TENANT' | 'ADMIN', tenantId: string | null): Promise<{ emails: string[]; userIds: string[] }> {
    if (audience === 'ADMIN') return { emails: (await this.prisma.platformSettings.findUnique({ where: { id: 1 } }))?.notificationEmails ?? [], userIds: [] };
    if (!tenantId) return { emails: [], userIds: [] };
    const owners = await this.prisma.tenantMembership.findMany({
      where: { tenantId, role: { in: ['OWNER', 'ADMIN'] } },
      select: { user: { select: { id: true, email: true } } },
    });
    return { emails: owners.map((o) => o.user.email), userIds: owners.map((o) => o.user.id) };
  }

  async listForTenant(tenantId: string, page = 1) {
    const where = { audience: 'TENANT' as const, tenantId, dismissedAt: null };
    const [items, total, unread] = await this.prisma.$transaction([
      this.prisma.notification.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * 20, take: 20 }),
      this.prisma.notification.count({ where }),
      this.prisma.notification.count({ where: { ...where, readAt: null } }),
    ]);
    return { items: items.map(strip), total, unread, page, pageSize: 20, totalPages: Math.max(1, Math.ceil(total / 20)) };
  }

  async listForAdmin(page = 1) {
    const where = { audience: 'ADMIN' as const };
    const [items, total, unread] = await this.prisma.$transaction([
      this.prisma.notification.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * 30, take: 30 }),
      this.prisma.notification.count({ where }),
      this.prisma.notification.count({ where: { ...where, readAt: null } }),
    ]);
    return { items: items.map(strip), total, unread, page, pageSize: 30, totalPages: Math.max(1, Math.ceil(total / 30)) };
  }

  dismiss(tenantId: string, id: string) {
    return dismissTenantNotification(this.prisma, tenantId, id);
  }

  async markRead(scope: { audience: 'TENANT'; tenantId: string } | { audience: 'ADMIN' }, id: string) {
    const where: Prisma.NotificationWhereInput = {
      audience: scope.audience,
      ...(scope.audience === 'TENANT' ? { tenantId: scope.tenantId } : {}),
      readAt: null,
    };
    if (id === 'all') {
      await this.prisma.notification.updateMany({ where, data: { readAt: new Date() } });
      return;
    }
    const result = await this.prisma.notification.updateMany({ where: { ...where, id }, data: { readAt: new Date() } });
    if (result.count === 0) {
      const exists = await this.prisma.notification.count({ where: { ...where, readAt: undefined, id } });
      if (!exists) throw new AppError(HttpStatus.NOT_FOUND, 'NOTIFICATION_NOT_FOUND', 'No se encontró la notificación.');
    }
  }
}

export async function dismissTenantNotification(prisma: PrismaService, tenantId: string, id: string): Promise<void> {
  const now = new Date();
  const where: Prisma.NotificationWhereInput = { audience: 'TENANT', tenantId, dismissedAt: null, ...(id === 'all' ? {} : { id }) };
  await prisma.notification.updateMany({ where: { ...where, readAt: null }, data: { readAt: now } });
  const result = await prisma.notification.updateMany({ where, data: { dismissedAt: now } });
  if (id !== 'all' && result.count === 0) throw new AppError(HttpStatus.NOT_FOUND, 'NOTIFICATION_NOT_FOUND', 'No se encontró la notificación.');
}

function strip<T extends { dedupeKey: string; tenantId: string | null }>(n: T) {
  const { dedupeKey: _d, tenantId: _t, ...rest } = n;
  return rest;
}
