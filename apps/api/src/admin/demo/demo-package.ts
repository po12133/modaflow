const MAGIC = Buffer.from('MFDEMO1\n', 'utf8');

export const DEMO_EXTENSION = '.mfdemo';
export const MAX_DEMO_PACKAGE_BYTES = 300 * 1024 * 1024;

export interface DemoAccount {
  tenant: { id: string; name: string };
  owner: { id: string; name: string; email: string; password_hash: string | null };
}

export interface DemoPackageFile {
  path: string;
  size: number;
}

export interface DemoPackageHeader {
  format: 1;
  exportedAt: string;
  account: DemoAccount;
  snapshot: Record<string, unknown>;
  files: DemoPackageFile[];
}

export interface DemoPackage {
  header: DemoPackageHeader;
  files: { path: string; body: Buffer }[];
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function packDemo(header: Omit<DemoPackageHeader, 'files'>, files: { path: string; body: Buffer }[]): Buffer {
  const full: DemoPackageHeader = { ...header, files: files.map((f) => ({ path: f.path, size: f.body.length })) };
  const head = Buffer.from(JSON.stringify(full), 'utf8');
  const length = Buffer.alloc(4);
  length.writeUInt32BE(head.length);
  return Buffer.concat([MAGIC, length, head, ...files.map((f) => f.body)]);
}

function assertHeader(header: DemoPackageHeader) {
  const { account, files } = header;
  if (header.format !== 1 || !UUID.test(account?.tenant?.id ?? '') || !UUID.test(account?.owner?.id ?? '') || !account.owner.email) {
    throw new Error('Invalid demo package header');
  }
  if (typeof header.snapshot !== 'object' || header.snapshot === null || !Array.isArray(files)) throw new Error('Invalid demo package header');
  for (const f of files) {
    if (typeof f.path !== 'string' || !f.path || f.path.startsWith('/') || f.path.split('/').includes('..') || !Number.isInteger(f.size) || f.size < 0) {
      throw new Error('Invalid demo package file');
    }
  }
}

export function unpackDemo(file: Buffer): DemoPackage {
  if (file.length < MAGIC.length + 4 || !file.subarray(0, MAGIC.length).equals(MAGIC)) throw new Error('Not a ModaFlow demo package');
  const length = file.readUInt32BE(MAGIC.length);
  const start = MAGIC.length + 4;
  const header = JSON.parse(file.subarray(start, start + length).toString('utf8')) as DemoPackageHeader;
  assertHeader(header);
  let offset = start + length;
  const files = header.files.map((f) => {
    const body = file.subarray(offset, offset + f.size);
    if (body.length !== f.size) throw new Error('Truncated demo package');
    offset += f.size;
    return { path: f.path, body };
  });
  if (offset !== file.length) throw new Error('Unexpected data in demo package');
  return { header, files };
}

/** Points every reference to the exported owner at the owner that exists in this environment. */
export function retargetOwner(snapshot: Record<string, unknown>, fromUserId: string, toUserId: string): Record<string, unknown> {
  if (fromUserId === toUserId) return snapshot;
  return JSON.parse(JSON.stringify(snapshot).split(fromUserId).join(toUserId)) as Record<string, unknown>;
}

export function demoFileName(at: Date): string {
  return `modaflow-demo-${at.toISOString().slice(0, 10)}${DEMO_EXTENSION}`;
}

export function contentTypeOf(path: string): string {
  const ext = path.slice(path.lastIndexOf('.') + 1).toLowerCase();
  return (
    { webp: 'image/webp', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', svg: 'image/svg+xml', pdf: 'application/pdf' }[ext] ??
    'application/octet-stream'
  );
}
