import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { HttpStatus, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PasswordService } from '../../auth/password.service.js';
import { AppError } from '../../common/app-error.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { AdminEnvironmentVariables } from '../admin-env.js';
import { AuditService } from '../audit/audit.service.js';
import { migrateDeploy, pgRestore } from './backup-runner.js';
import { BackupsService } from './backups.service.js';

@Injectable()
export class BackupRestoreService {
  private readonly logger = new Logger(BackupRestoreService.name);
  private busy = false;

  constructor(
    private readonly prisma: PrismaService,
    private readonly backups: BackupsService,
    private readonly audit: AuditService,
    private readonly passwords: PasswordService,
    private readonly config: ConfigService<AdminEnvironmentVariables, true>,
  ) {}

  async restore(id: string, staffId: string, password: string, ip: string | null) {
    const ownerUrl = this.config.get('BACKUP_RESTORE_DATABASE_URL', { infer: true });
    if (!ownerUrl) throw new AppError(HttpStatus.SERVICE_UNAVAILABLE, 'BACKUP_NOT_CONFIGURED', 'Falta BACKUP_RESTORE_DATABASE_URL en el servidor.');
    const staff = await this.prisma.staff.findUniqueOrThrow({ where: { id: staffId }, select: { email: true, passwordHash: true } });
    if (!staff.passwordHash || !(await this.passwords.verify(staff.passwordHash, password))) {
      await this.audit.record({ actorId: staffId, action: 'BACKUP_RESTORE_DENIED', entityType: 'Backup', entityId: id, result: 'FAILURE', ip });
      throw new AppError(HttpStatus.FORBIDDEN, 'INVALID_PASSWORD', 'La contraseña no es correcta.', {
        errors: { password: ['La contraseña no es correcta.'] },
      });
    }
    if (this.busy) throw new AppError(HttpStatus.CONFLICT, 'BACKUP_RUNNING', 'Ya hay una restauración en curso.');
    this.busy = true;
    const dir = await mkdtemp(join(tmpdir(), 'modaflow-restore-'));
    try {
      const { manifest, dump } = await this.backups.decrypted(id);
      const dumpFile = join(dir, 'database.dump');
      await writeFile(dumpFile, dump, { mode: 0o600 });
      const safetyBackupId = await this.backups.createAndWait(staffId);
      const keep = await this.prisma.backup.findMany();
      this.logger.warn(`Restoring backup ${id} (${manifest.createdAt}) requested by ${staff.email}; safety backup ${safetyBackupId}`);
      await pgRestore(ownerUrl, dumpFile);
      await migrateDeploy(ownerUrl);
      await this.keepBackups(keep);
      const actor = await this.prisma.staff.findUnique({ where: { id: staffId }, select: { id: true } });
      await this.audit.record({
        actorId: actor?.id ?? null,
        action: 'BACKUP_RESTORED',
        entityType: 'Backup',
        entityId: id,
        after: { backupCreatedAt: manifest.createdAt, safetyBackupId },
        reason: `Restaurado desde el panel por ${staff.email}`,
        ip,
      });
      return { safetyBackupId, backupCreatedAt: manifest.createdAt };
    } catch (error) {
      if (error instanceof AppError) throw error;
      this.logger.error(`Restore of ${id} failed: ${(error as Error).message}`);
      throw new AppError(
        HttpStatus.INTERNAL_SERVER_ERROR,
        'BACKUP_NOT_READY',
        `La restauración no se aplicó (los datos siguen igual): ${(error as Error).message.slice(0, 300)}`,
      );
    } finally {
      this.busy = false;
      await rm(dir, { recursive: true, force: true });
    }
  }

  private async keepBackups(rows: Awaited<ReturnType<PrismaService['backup']['findMany']>>) {
    const [staff, present] = await Promise.all([this.prisma.staff.findMany({ select: { id: true } }), this.prisma.backup.findMany({ select: { id: true } })]);
    const staffIds = new Set(staff.map((s) => s.id));
    const presentIds = new Set(present.map((b) => b.id));
    const missing = rows
      .filter((b) => !presentIds.has(b.id))
      .map((b) => ({ ...b, createdById: b.createdById && staffIds.has(b.createdById) ? b.createdById : null }));
    if (missing.length) await this.prisma.backup.createMany({ data: missing });
  }
}
