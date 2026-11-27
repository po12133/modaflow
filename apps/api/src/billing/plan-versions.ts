import type { Plan, Prisma } from '../generated/prisma/client.js';

type Db = Prisma.TransactionClient;

export const VERSIONED_FIELDS = [
  'name',
  'priceCents',
  'billingPeriod',
  'durationDays',
  'maxProducts',
  'aiAnalysesLimit',
  'aiAnalysesPeriod',
  'maxUsers',
  'maxBranches',
  'inventoryAndSales',
  'advancedReports',
  'onlineCatalog',
  'advancedManagement',
  'isTrial',
] as const;

type VersionedFields = Pick<Plan, (typeof VERSIONED_FIELDS)[number]>;

export const versionCode = (planCode: string, version: number) => `${planCode.toUpperCase()}-V${version}`;

export const nextVersionNumber = (latest: number | null) => Math.floor(latest ?? 0) + 1;

const versionedData = (plan: Plan) => Object.fromEntries(VERSIONED_FIELDS.map((f) => [f, plan[f]])) as VersionedFields;

export async function latestVersion(db: Db, planId: string) {
  return db.planVersion.findFirstOrThrow({ where: { planId }, orderBy: { version: 'desc' } });
}

export async function snapshotPlan(db: Db, plan: Plan, actorId: string | null) {
  const last = await db.planVersion.findFirst({ where: { planId: plan.id }, orderBy: { version: 'desc' }, select: { version: true } });
  const version = nextVersionNumber(last?.version ?? null);
  return db.planVersion.create({ data: { ...versionedData(plan), planId: plan.id, version, code: versionCode(plan.code, version), createdById: actorId } });
}

/** Applies in-place plan edits to the version currently offered, without creating a new one. */
export async function syncLatestVersion(db: Db, plan: Plan) {
  const latest = await db.planVersion.findFirst({ where: { planId: plan.id }, orderBy: { version: 'desc' }, select: { id: true } });
  if (!latest) return snapshotPlan(db, plan, null);
  return db.planVersion.update({ where: { id: latest.id }, data: versionedData(plan) });
}

const isoDay = (d: Date) => d.toISOString().slice(0, 10);

export interface HonorWindow {
  supersededAt: Date | null;
  honoredUntil: Date | null;
}

/** A version keeps its price for its subscribers while it is current, or after being replaced until honoredUntil (null = forever). */
export function isHonored(v: HonorWindow, today: string): boolean {
  return !v.supersededAt || !v.honoredUntil || isoDay(v.honoredUntil) >= today;
}

export function chargeableVersion<V extends HonorWindow & { planId: string }>(current: V | null, planId: string, latest: V, today: string): V {
  return current && current.planId === planId && isHonored(current, today) ? current : latest;
}

/** Earliest day a superseded price may stop being honored, given the configured notice. */
export function minimumHonorDate(today: string, noticeDays: number): string {
  const d = new Date(`${today}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + noticeDays);
  return isoDay(d);
}

export function versionPricing(version: HonorWindow | null, listPriceCents: number, today: string) {
  if (!version?.supersededAt) return null;
  return { listPriceCents, keepsPriceUntil: version.honoredUntil ? isoDay(version.honoredUntil) : null, ended: !isHonored(version, today) };
}
