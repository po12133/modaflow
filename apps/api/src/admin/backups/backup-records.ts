export const BACKUP_SELECT = {
  id: true,
  status: true,
  source: true,
  sizeBytes: true,
  databaseBytes: true,
  fileCount: true,
  filesBytes: true,
  errorMessage: true,
  startedAt: true,
  finishedAt: true,
  storageKey: true,
  createdByEmail: true,
  createdBy: { select: { name: true, email: true } },
} as const;
export const storageKeyFor = (id: string) => `backups/${id}.mfbackup`;
export const num = (v: bigint | null) => (v === null ? null : Number(v));
