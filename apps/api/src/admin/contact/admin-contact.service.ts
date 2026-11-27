import { HttpStatus, Injectable } from '@nestjs/common';
import { AppError } from '../../common/app-error.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AuditService } from '../audit/audit.service.js';
import type { ListContactMessagesDto, SetContactStatusDto } from './dto.js';

const PAGE_SIZE = 20;

@Injectable()
export class AdminContactService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async list(q: ListContactMessagesDto) {
    const page = q.page ?? 1;
    const where: Prisma.ContactMessageWhereInput = { ...(q.status ? { status: q.status } : {}), ...(q.source ? { source: q.source } : {}) };
    const [items, total, unattended] = await this.prisma.$transaction([
      this.prisma.contactMessage.findMany({
        where,
        orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
        select: {
          id: true,
          source: true,
          status: true,
          name: true,
          email: true,
          phone: true,
          subject: true,
          message: true,
          createdAt: true,
          attendedAt: true,
          tenant: { select: { id: true, name: true } },
          attendedBy: { select: { name: true } },
        },
      }),
      this.prisma.contactMessage.count({ where }),
      this.prisma.contactMessage.count({ where: { status: 'NEW' } }),
    ]);
    return { items, total, page, pageSize: PAGE_SIZE, totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)), unattended };
  }

  async setStatus(id: string, dto: SetContactStatusDto, actorId: string, ip: string | null) {
    const before = await this.prisma.contactMessage.findUnique({ where: { id }, select: { status: true, subject: true } });
    if (!before) throw new AppError(HttpStatus.NOT_FOUND, 'CONTACT_MESSAGE_NOT_FOUND', 'No se encontró el mensaje.');
    const attended = dto.status === 'ATTENDED';
    await this.prisma.contactMessage.update({
      where: { id },
      data: { status: dto.status, attendedAt: attended ? new Date() : null, attendedById: attended ? actorId : null },
    });
    await this.audit.record({
      actorId,
      action: attended ? 'CONTACT_MESSAGE_ATTENDED' : 'CONTACT_MESSAGE_REOPENED',
      entityType: 'ContactMessage',
      entityId: id,
      before: { status: before.status },
      after: { status: dto.status, subject: before.subject },
      ip,
    });
    return { id, status: dto.status };
  }
}
