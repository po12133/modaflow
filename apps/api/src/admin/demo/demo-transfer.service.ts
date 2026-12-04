import { randomUUID } from 'node:crypto';
import { HttpStatus, Injectable } from '@nestjs/common';
import { latestVersion } from '../../billing/plan-versions.js';
import { AppError } from '../../common/app-error.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { DEMO_PLAN_CODE } from '../../plans/demo-plan.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { StorageService } from '../../storage/storage.service.js';
import { AuditService } from '../audit/audit.service.js';
import { basePrefix, dropBaseFiles, restoreBaseFiles } from './demo-files.js';
import { type DemoAccount, contentTypeOf, demoFileName, packDemo, retargetOwner, unpackDemo } from './demo-package.js';
import { importFailure } from './demo-transfer-errors.js';

const EXPORT_PREFIX = 'demo-exports/';

@Injectable()
export class DemoTransferService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    private readonly audit: AuditService,
  ) {}

  async export(staffId: string, ip: string | null) {
    this.storage.assertConfigured();
    const tenant = await this.prisma.tenant.findFirst({ where: { demoMode: { not: null } }, select: { id: true } });
    if (!tenant) throw new AppError(HttpStatus.NOT_FOUND, 'DEMO_NOT_FOUND', 'Todavía no hay una tienda demo para exportar.');
    const base = await this.prisma.demoSnapshot.findUnique({ where: { tenantId: tenant.id }, select: { data: true } });
    if (!base) throw new AppError(HttpStatus.CONFLICT, 'DEMO_NO_BASE', 'Guarda la tienda demo como base antes de exportarla.');
    const [row] = await this.prisma.$queryRaw<{ data: DemoAccount }[]>`SELECT public.demo_account(${tenant.id}::uuid) AS data`;
    if (!row?.data) throw new AppError(HttpStatus.CONFLICT, 'DEMO_NOT_FOUND', 'La tienda demo no tiene propietario.');

    const prefix = basePrefix(tenant.id);
    const keys = await this.storage.listKeys(prefix);
    const files = [];
    for (const key of keys) files.push({ path: key.slice(prefix.length), body: await this.storage.get(key) });
    const now = new Date();
    const file = packDemo({ format: 1, exportedAt: now.toISOString(), account: row.data, snapshot: base.data as Record<string, unknown> }, files);

    await this.storage.deleteMany(await this.storage.listKeys(EXPORT_PREFIX));
    const key = `${EXPORT_PREFIX}${randomUUID()}.mfdemo`;
    await this.storage.put(key, file, 'application/octet-stream');
    const fileName = demoFileName(now);
    await this.audit.record({
      actorId: staffId,
      action: 'DEMO_EXPORTED',
      entityType: 'Tenant',
      entityId: tenant.id,
      after: { files: files.length, bytes: file.length },
      ip,
    });
    return { url: await this.storage.downloadUrl(key, fileName), fileName };
  }

  async import(file: Buffer, staffId: string, ip: string | null) {
    this.storage.assertConfigured();
    let pkg;
    try {
      pkg = unpackDemo(file);
    } catch {
      throw new AppError(HttpStatus.BAD_REQUEST, 'INVALID_DEMO_PACKAGE', 'El archivo no es una exportación de la cuenta demo de ModaFlow.');
    }
    const { account, snapshot } = pkg.header;
    const tenantId = account.tenant.id;
    const plan = await this.prisma.plan.findUnique({ where: { code: DEMO_PLAN_CODE }, select: { id: true } });
    if (!plan) throw new AppError(HttpStatus.NOT_FOUND, 'PLAN_NOT_FOUND', 'Falta el plan Demo: ejecuta el seed de la base de datos.');
    const version = await latestVersion(this.prisma, plan.id);

    let data: Record<string, unknown>;
    try {
      const [created] = await this.prisma.$queryRaw<{ user_id: string }[]>`
        SELECT public.demo_import_account(${tenantId}::uuid, ${JSON.stringify(account)}::jsonb, ${plan.id}::uuid, ${version.id}::uuid) AS user_id`;
      data = retargetOwner(snapshot, account.owner.id, created!.user_id);
      await this.prisma.$executeRaw`SELECT public.demo_restore(${tenantId}::uuid, ${JSON.stringify(data)}::jsonb)`;
    } catch (error) {
      throw importFailure(error);
    }

    await dropBaseFiles(this.storage, tenantId);
    const prefix = basePrefix(tenantId);
    for (const f of pkg.files) await this.storage.put(prefix + f.path, f.body, contentTypeOf(f.path));
    await restoreBaseFiles(this.storage, tenantId);

    const staff = await this.prisma.staff.findUnique({ where: { id: staffId }, select: { email: true } });
    const values = {
      data: data as Prisma.InputJsonValue,
      imageKeys: pkg.files.map((f) => f.path),
      savedById: staffId,
      savedByEmail: staff?.email ?? '',
      savedAt: new Date(),
      restoredAt: new Date(),
    };
    await this.prisma.demoSnapshot.upsert({ where: { tenantId }, create: { tenantId, ...values }, update: values });
    await this.prisma.tenant.update({ where: { id: tenantId }, data: { demoMode: 'LIVE' } });
    await this.audit.record({
      actorId: staffId,
      action: 'DEMO_IMPORTED',
      entityType: 'Tenant',
      entityId: tenantId,
      after: { exportedAt: pkg.header.exportedAt, files: pkg.files.length, demoMode: 'LIVE' },
      ip,
    });
  }
}
