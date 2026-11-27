import { Injectable } from '@nestjs/common';
import type { ContactSource } from '../generated/prisma/enums.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { ContactMessageDto, SupportMessageDto } from './dto.js';

const ORIGIN: Record<ContactSource, string> = { PUBLIC: 'el formulario de contacto del sitio web', CUSTOMER: 'atención al cliente' };

interface NewMessage {
  source: ContactSource;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  ip: string | null;
  tenantId?: string;
  userId?: string;
}

@Injectable()
export class ContactService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  async publicInfo() {
    const s = await this.prisma.platformSettings.findUniqueOrThrow({
      where: { id: 1 },
      select: { platformName: true, contactEmail: true, supportWhatsapp: true },
    });
    return { name: s.platformName, email: s.contactEmail, whatsapp: s.supportWhatsapp };
  }

  /** Messages carrying the hidden "website" field come from bots: they are accepted silently and discarded. */
  async submitPublic(dto: ContactMessageDto, ip: string | null) {
    if (dto.website) return { ok: true };
    await this.save({ source: 'PUBLIC', name: dto.name, email: dto.email, phone: dto.phone ?? null, subject: dto.subject, message: dto.message, ip });
    return { ok: true };
  }

  async submitSupport(tenantId: string, userId: string, dto: SupportMessageDto, ip: string | null) {
    const [user, tenant] = await Promise.all([
      this.prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { name: true, email: true } }),
      this.prisma.tenant.findUniqueOrThrow({ where: { id: tenantId }, select: { name: true } }),
    ]);
    await this.save({
      source: 'CUSTOMER',
      tenantId,
      userId,
      name: `${user.name} (${tenant.name})`.slice(0, 80),
      email: user.email,
      phone: null,
      subject: dto.subject,
      message: dto.message,
      ip,
    });
    return this.listForTenant(tenantId);
  }

  async listForTenant(tenantId: string) {
    return this.prisma.contactMessage.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
      take: 20,
      select: { id: true, subject: true, message: true, status: true, createdAt: true, attendedAt: true },
    });
  }

  private async save(data: NewMessage) {
    const row = await this.prisma.contactMessage.create({ data, select: { id: true } });
    await this.notifications.notify({
      audience: 'ADMIN',
      type: 'CONTACT_MESSAGE',
      dedupeKey: `admin:contact:${row.id}`,
      data: { subject: data.subject, sender: `${data.name} <${data.email}>`, origin: ORIGIN[data.source] },
    });
  }
}
