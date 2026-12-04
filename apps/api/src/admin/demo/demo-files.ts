import type { StorageService } from '../../storage/storage.service.js';

const DELETE_BATCH = 1000;

export const shopPrefix = (tenantId: string) => `tenants/${tenantId}/`;
export const basePrefix = (tenantId: string) => `demo-base/${tenantId}/`;

async function deleteAll(storage: StorageService, keys: string[]): Promise<void> {
  for (let i = 0; i < keys.length; i += DELETE_BATCH) await storage.deleteMany(keys.slice(i, i + DELETE_BATCH));
}

async function copyTree(storage: StorageService, from: string, to: string): Promise<string[]> {
  const keys = await storage.listKeys(from);
  for (const key of keys) await storage.copy(key, to + key.slice(from.length));
  return keys.map((key) => key.slice(from.length));
}

/** Replaces the saved copy of the demo shop's files with its current files. */
export async function saveBaseFiles(storage: StorageService, tenantId: string): Promise<string[]> {
  await deleteAll(storage, await storage.listKeys(basePrefix(tenantId)));
  return copyTree(storage, shopPrefix(tenantId), basePrefix(tenantId));
}

/** Puts back exactly the saved files: visitor uploads are removed, deleted photos return. */
export async function restoreBaseFiles(storage: StorageService, tenantId: string): Promise<number> {
  await deleteAll(storage, await storage.listKeys(shopPrefix(tenantId)));
  return (await copyTree(storage, basePrefix(tenantId), shopPrefix(tenantId))).length;
}

export async function dropBaseFiles(storage: StorageService, tenantId: string): Promise<void> {
  await deleteAll(storage, await storage.listKeys(basePrefix(tenantId)));
}
