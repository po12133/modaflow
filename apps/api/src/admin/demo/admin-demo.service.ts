import { HttpStatus, Injectable } from '@nestjs/common';
import { AppError } from '../../common/app-error.js';
import type { Prisma } from '../../generated/prisma/client.js';
import type { DemoMode } from '../../generated/prisma/enums.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { StorageService } from '../../storage/storage.service.js';
import { AuditService } from '../audit/audit.service.js';
import { dropBaseFiles, restoreBaseFiles, saveBaseFiles } from './demo-files.js';
import { endDemoSubscription, startDemoSubscription } from './demo-subscription.js';

const DEMO_SELECT = {
  id: true,
  name: true,
  demoMode: true,
  memberships: { where: { role: 'OWNER' }, orderBy: { createdAt: 'asc' }, take: 1, select: { user: { select: { id: true, email: true, name: true } } } },
  _count: { select: { products: { where: { status: 'ACTIVE' } }, sales: true } },
} as const;

const notFound = () => new AppError(HttpStatus.NOT_FOUND, 'DEMO_NOT_FOUND', 'Todavía no hay una tienda demo. Convierte una tienda desde su detalle.');

@Injectable()
export class AdminDemoService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    private readonly audit: AuditService,
  ) {}

  async status() {
    const tenant = await this.prisma.tenant.findFirst({ where: { demoMode: { not: null } }, select: DEMO_SELECT });
    if (!tenant) return { demo: null };
    const base = await this.prisma.demoSnapshot.findUnique({
      where: { tenantId: tenant.id },
      select: { savedAt: true, savedByEmail: true, restoredAt: true, imageKeys: true },
    });
    return {
      demo: {
        tenantId: tenant.id,
        name: tenant.name,
        mode: tenant.demoMode,
        owner: tenant.memberships[0]?.user ?? null,
        products: tenant._count.products,
        sales: tenant._count.sales,
        base: base ? { savedAt: base.savedAt, savedByEmail: base.savedByEmail, restoredAt: base.restoredAt, files: base.imageKeys.length } : null,
      },
    };
  }

  async convert(tenantId: string, staffId: string, ip: string | null) {
    await this.prisma.$transaction(async (tx) => {
      if (await tx.tenant.findFirst({ where: { demoMode: { not: null } }, select: { id: true } })) {
        throw new AppError(HttpStatus.CONFLICT, 'DEMO_ALREADY_EXISTS', 'Ya existe una tienda demo. Quítale la marca antes de convertir otra.');
      }
      if (await tx.subscriptionPeriod.count({ where: { tenantId, paymentRequestId: { not: null } } })) {
        throw new AppError(HttpStatus.CONFLICT, 'DEMO_TENANT_HAS_PAYMENTS', 'Esta tienda tiene pagos registrados: usa una cuenta creada solo para la demo.');
      }
      await tx.tenant.update({ where: { id: tenantId }, data: { demoMode: 'PREPARING' } });
      await startDemoSubscription(tx, tenantId, staffId, new Date());
      await this.record(tx, staffId, 'DEMO_CONVERTED', tenantId, { demoMode: 'PREPARING' }, ip);
    });
    return this.status();
  }

  async saveBase(staffId: string, ip: string | null) {
    const tenantId = await this.demoTenantId();
    const [row] = await this.prisma.$queryRaw<{ data: Prisma.InputJsonValue }[]>`SELECT public.demo_snapshot(${tenantId}::uuid) AS data`;
    if (!row) throw notFound();
    const imageKeys = await saveBaseFiles(this.storage, tenantId);
    const staff = await this.prisma.staff.findUnique({ where: { id: staffId }, select: { email: true } });
    const values = { data: row.data, imageKeys, savedById: staffId, savedByEmail: staff?.email ?? '', savedAt: new Date() };
    await this.prisma.demoSnapshot.upsert({ where: { tenantId }, create: { tenantId, ...values }, update: values });
    await this.record(this.prisma, staffId, 'DEMO_BASE_SAVED', tenantId, { files: imageKeys.length }, ip);
    return this.status();
  }

  async restore(staffId: string | null, ip: string | null) {
    const tenantId = await this.demoTenantId();
    const base = await this.prisma.demoSnapshot.findUnique({ where: { tenantId }, select: { data: true } });
    if (!base) throw new AppError(HttpStatus.CONFLICT, 'DEMO_NO_BASE', 'Primero guarda la tienda demo como base.');
    await this.prisma.$executeRaw`SELECT public.demo_restore(${tenantId}::uuid, ${JSON.stringify(base.data)}::jsonb)`;
    const files = await restoreBaseFiles(this.storage, tenantId);
    await this.prisma.demoSnapshot.update({ where: { tenantId }, data: { restoredAt: new Date() } });
    await this.record(this.prisma, staffId, 'DEMO_RESTORED', tenantId, { files }, ip);
    return this.status();
  }

  async setMode(mode: DemoMode, staffId: string, ip: string | null) {
    const tenantId = await this.demoTenantId();
    if (mode === 'LIVE' && !(await this.prisma.demoSnapshot.findUnique({ where: { tenantId }, select: { tenantId: true } }))) {
      throw new AppError(HttpStatus.CONFLICT, 'DEMO_NO_BASE', 'Guarda la tienda como base antes de publicarla: así se puede restaurar cada noche.');
    }
    await this.prisma.$transaction(async (tx) => {
      await tx.tenant.update({ where: { id: tenantId }, data: { demoMode: mode } });
      if (mode === 'PREPARING') await this.closeSessions(tx, tenantId);
      await this.record(tx, staffId, mode === 'LIVE' ? 'DEMO_PUBLISHED' : 'DEMO_UNPUBLISHED', tenantId, { demoMode: mode }, ip);
    });
    return this.status();
  }

  async release(staffId: string, ip: string | null) {
    const tenantId = await this.demoTenantId();
    await this.prisma.$transaction(async (tx) => {
      await tx.tenant.update({ where: { id: tenantId }, data: { demoMode: null } });
      await endDemoSubscription(tx, tenantId, staffId, new Date());
      await this.closeSessions(tx, tenantId);
      await tx.demoSnapshot.deleteMany({ where: { tenantId } });
      await this.record(tx, staffId, 'DEMO_RELEASED', tenantId, { demoMode: null }, ip);
    });
    await dropBaseFiles(this.storage, tenantId);
    return this.status();
  }

  async liveTenantWithBase(): Promise<string | null> {
    const tenant = await this.prisma.tenant.findFirst({ where: { demoMode: 'LIVE' }, select: { id: true } });
    if (!tenant) return null;
    return (await this.prisma.demoSnapshot.findUnique({ where: { tenantId: tenant.id }, select: { tenantId: true } }))?.tenantId ?? null;
  }

  private async demoTenantId(): Promise<string> {
    const tenant = await this.prisma.tenant.findFirst({ where: { demoMode: { not: null } }, select: { id: true } });
    if (!tenant) throw notFound();
    return tenant.id;
  }

  private async closeSessions(tx: Prisma.TransactionClient, tenantId: string) {
    const owners = await tx.tenantMembership.findMany({ where: { tenantId }, select: { userId: true } });
    await tx.session.deleteMany({ where: { userId: { in: owners.map((o) => o.userId) } } });
  }

  private record(
    db: Prisma.TransactionClient | PrismaService,
    actorId: string | null,
    action: string,
    tenantId: string,
    after: Record<string, unknown>,
    ip: string | null,
  ) {
    return this.audit.record({ actorId, action, entityType: 'Tenant', entityId: tenantId, after, ip }, db);
  }
}
