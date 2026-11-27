import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { pgConnection } from './backup-format.js';

const run = promisify(execFile);
const MAX_OUTPUT = 16 * 1024 * 1024;
export const BACKUP_DB_ROLE = 'modaflow_backup';

function failure(error: unknown): Error {
  const stderr = (error as { stderr?: string }).stderr?.trim();
  return new Error(stderr ? stderr.split('\n').slice(-3).join(' ') : (error as Error).message);
}

export async function pgDumpVersion(): Promise<string> {
  const { stdout } = await run('pg_dump', ['--version']);
  return stdout.trim();
}

export async function pgDump(databaseUrl: string, password: string): Promise<Buffer> {
  const c = pgConnection(databaseUrl, BACKUP_DB_ROLE);
  const dir = await mkdtemp(join(tmpdir(), 'modaflow-backup-'));
  const file = join(dir, 'database.dump');
  try {
    await run('pg_dump', ['--format=custom', '--no-password', '-h', c.host, '-p', c.port, '-U', c.user, '-d', c.database, '-f', file], {
      env: { ...process.env, PGPASSWORD: password },
      maxBuffer: MAX_OUTPUT,
    });
    return await readFile(file);
  } catch (error) {
    throw failure(error);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

export async function pgRestore(ownerUrl: string, dumpFile: string): Promise<void> {
  const url = new URL(ownerUrl);
  const c = pgConnection(ownerUrl, decodeURIComponent(url.username));
  const args = [
    '--clean',
    '--if-exists',
    '--no-owner',
    '--single-transaction',
    '--exit-on-error',
    '--no-password',
    '-h',
    c.host,
    '-p',
    c.port,
    '-U',
    c.user,
    '-d',
    c.database,
    dumpFile,
  ];
  try {
    await run('pg_restore', args, { env: { ...process.env, PGPASSWORD: decodeURIComponent(url.password) }, maxBuffer: MAX_OUTPUT });
  } catch (error) {
    throw failure(error);
  }
}

export async function migrateDeploy(ownerUrl: string): Promise<void> {
  try {
    await run('npx', ['prisma', 'migrate', 'deploy'], { env: { ...process.env, DATABASE_URL: ownerUrl }, maxBuffer: MAX_OUTPUT });
  } catch (error) {
    throw failure(error);
  }
}
