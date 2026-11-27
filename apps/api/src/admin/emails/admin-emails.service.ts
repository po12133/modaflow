import { HttpStatus, Injectable } from '@nestjs/common';
import { AppError } from '../../common/app-error.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { EMAIL_KINDS, emailKind } from '../../mail/email-kinds.js';
import { MailService } from '../../mail/mail.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AuditService } from '../audit/audit.service.js';
import type { EmailLogsQueryDto } from './dto.js';

const STATS_DAYS = 30;
const LIST_SELECT = {
  id: true,
  kind: true,
  recipients: true,
  userId: true,
  tenantId: true,
  subject: true,
  status: true,
  error: true,
  resendOfId: true,
  staffId: true,
  createdAt: true,
} as const;

const notFound = () => new AppError(HttpStatus.NOT_FOUND, 'EMAIL_NOT_FOUND', 'No se encontró el correo.');

@Injectable()
export class AdminEmailsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
    private readonly audit: AuditService,
  ) {}

  async kinds() {
    const since = new Date(Date.now() - STATS_DAYS * 86_400_000);
    const [settings, grouped] = await Promise.all([
      this.prisma.platformSettings.findUniqueOrThrow({ where: { id: 1 }, select: { disabledEmailKinds: true } }),
      this.prisma.emailLog.groupBy({ by: ['kind', 'status'], where: { createdAt: { gte: since } }, _count: { _all: true }, orderBy: { kind: 'asc' } }),
    ]);
    const count = (kind: string, status: string) => grouped.find((g) => g.kind === kind && g.status === status)?._count._all ?? 0;
    return {
      statsDays: STATS_DAYS,
      emailConfigured: this.mail.isConfigured(),
      items: EMAIL_KINDS.map((k) => ({
        ...k,
        enabled: k.required || !settings.disabledEmailKinds.includes(k.kind),
        sent: count(k.kind, 'SENT'),
        failed: count(k.kind, 'FAILED'),
      })),
    };
  }

  async toggle(kind: string, enabled: boolean, staffId: string, ip: string | null) {
    const info = emailKind(kind);
    if (!info) throw new AppError(HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR', 'Tipo de correo desconocido.');
    if (info.required)
      throw new AppError(HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR', 'Este correo es necesario para entrar a la cuenta y no se puede desactivar.');
    const settings = await this.prisma.platformSettings.findUniqueOrThrow({ where: { id: 1 }, select: { disabledEmailKinds: true } });
    const before = settings.disabledEmailKinds;
    const after = enabled ? before.filter((k) => k !== kind) : [...new Set([...before, kind])];
    await this.prisma.$transaction(async (tx) => {
      await tx.platformSettings.update({ where: { id: 1 }, data: { disabledEmailKinds: after, updatedById: staffId } });
      await this.audit.record(
        {
          actorId: staffId,
          action: enabled ? 'EMAIL_KIND_ENABLED' : 'EMAIL_KIND_DISABLED',
          entityType: 'PlatformSettings',
          entityId: '1',
          before: { kind, enabled: !before.includes(kind) },
          after: { kind, enabled },
          ip,
        },
        tx,
      );
    });
    return { kind, enabled };
  }

  async list(q: EmailLogsQueryDto) {
    const page = q.page ?? 1;
    const pageSize = q.pageSize ?? 30;
    const search = q.search?.trim().toLowerCase();
    const where: Prisma.EmailLogWhereInput = {
      ...(q.kind ? { kind: q.kind } : {}),
      ...(q.status ? { status: q.status } : {}),
      ...(search ? { recipients: { has: search } } : {}),
    };
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.emailLog.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
        select: { ...LIST_SELECT, body: true },
      }),
      this.prisma.emailLog.count({ where }),
    ]);
    const items = await this.withNames(rows.map(({ body, ...r }) => ({ ...r, resendable: body !== null })));
    return { items, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
  }

  async detail(id: string) {
    const row = await this.prisma.emailLog.findUnique({ where: { id }, select: { ...LIST_SELECT, body: true } });
    if (!row) throw notFound();
    const [named] = await this.withNames([{ ...row, resendable: row.body !== null }]);
    return named!;
  }

  async resend(id: string, staffId: string, ip: string | null) {
    const row = await this.prisma.emailLog.findUnique({ where: { id } });
    if (!row) throw notFound();
    if (row.body === null) {
      throw new AppError(
        HttpStatus.CONFLICT,
        'EMAIL_NOT_RESENDABLE',
        'Por seguridad este correo no se reenvía: la persona debe pedir un código o enlace nuevo desde la app.',
      );
    }
    const status = await this.mail.deliver({
      kind: row.kind,
      recipients: row.recipients,
      subject: row.subject,
      text: row.body,
      userId: row.userId,
      tenantId: row.tenantId,
      notificationId: row.notificationId,
      resendOfId: row.id,
      staffId,
      ignoreDisabled: true,
    });
    await this.audit.record({
      actorId: staffId,
      action: 'EMAIL_RESENT',
      entityType: 'EmailLog',
      entityId: row.id,
      after: { kind: row.kind, status },
      result: status === 'SENT' ? 'SUCCESS' : 'FAILURE',
      ip,
    });
    return { status };
  }

  private async withNames<T extends { userId: string | null; tenantId: string | null; staffId: string | null; kind: string }>(rows: T[]) {
    const ids = (pick: (r: T) => string | null) => [...new Set(rows.map(pick).filter((v): v is string => v !== null))];
    const [users, tenants, staff] = await Promise.all([
      this.prisma.user.findMany({ where: { id: { in: ids((r) => r.userId) } }, select: { id: true, name: true } }),
      this.prisma.tenant.findMany({ where: { id: { in: ids((r) => r.tenantId) } }, select: { id: true, name: true } }),
      this.prisma.staff.findMany({ where: { id: { in: ids((r) => r.staffId) } }, select: { id: true, name: true } }),
    ]);
    const name = (list: { id: string; name: string }[], id: string | null) => (id ? (list.find((x) => x.id === id) ?? null) : null);
    return rows.map((r) => ({
      ...r,
      label: emailKind(r.kind)?.label ?? r.kind,
      user: name(users, r.userId),
      tenant: name(tenants, r.tenantId),
      staff: name(staff, r.staffId),
    }));
  }
}
