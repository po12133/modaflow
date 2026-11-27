import { roundUsd } from './ai-pricing.js';

export const LOW_CREDIT_PERCENT = 20;

export interface CreditLoad {
  serviceFrom: string;
  serviceTo: string | null;
  creditUsd: number;
  paidBob: number;
}

export interface GatewayUsage {
  usedFraction: number;
  expiresOn: string | null;
}

export interface CreditStatus {
  provider: 'anthropic' | 'teamsoclo';
  mode: 'BALANCE' | 'PERIOD';
  source: 'GATEWAY' | 'ESTIMATE';
  from: string;
  to: string | null;
  loads: number;
  creditUsd: number;
  consumedUsd: number;
  remainingUsd: number;
  percentLeft: number;
  paidBob: number;
  bobPerUsd: number;
  consumedBob: number;
  daysLeft: number | null;
  expired: boolean;
  low: boolean;
  unpricedModels: string[];
}

const daysBetween = (from: string, to: string) => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
const money = (value: number) => Math.round(value * 100) / 100;

export function creditStatus(
  provider: CreditStatus['provider'],
  loads: CreditLoad[],
  consumedUsd: number,
  today: string,
  unpricedModels: string[] = [],
  gateway: GatewayUsage | null = null,
): CreditStatus | null {
  if (loads.length === 0) return null;
  const creditUsd = loads.reduce((n, l) => n + l.creditUsd, 0);
  if (gateway) consumedUsd = creditUsd * Math.min(1, Math.max(0, gateway.usedFraction));
  const paidBob = loads.reduce((n, l) => n + l.paidBob, 0);
  const from = loads.map((l) => l.serviceFrom).sort()[0]!;
  const to =
    provider === 'teamsoclo'
      ? (gateway?.expiresOn ??
        loads
          .map((l) => l.serviceTo)
          .filter((v): v is string => Boolean(v))
          .sort()
          .at(-1) ??
        null)
      : null;
  const remainingUsd = Math.max(0, creditUsd - consumedUsd);
  const percentLeft = creditUsd > 0 ? Math.round((remainingUsd / creditUsd) * 1000) / 10 : 0;
  const bobPerUsd = creditUsd > 0 ? paidBob / creditUsd : 0;
  const daysLeft = to ? daysBetween(today, to) : null;
  const expired = daysLeft !== null && daysLeft < 0;
  return {
    provider,
    mode: provider === 'teamsoclo' ? 'PERIOD' : 'BALANCE',
    source: gateway ? 'GATEWAY' : 'ESTIMATE',
    from,
    to,
    loads: loads.length,
    creditUsd: money(creditUsd),
    consumedUsd: roundUsd(consumedUsd),
    remainingUsd: roundUsd(remainingUsd),
    percentLeft,
    paidBob: money(paidBob),
    bobPerUsd: Math.round(bobPerUsd * 10_000) / 10_000,
    consumedBob: money(consumedUsd * bobPerUsd),
    daysLeft,
    expired,
    low: !expired && percentLeft <= LOW_CREDIT_PERCENT,
    unpricedModels: gateway ? [] : unpricedModels,
  };
}

export function activePackage<T extends { serviceFrom: string; serviceTo: string | null }>(packages: T[], today: string): T | null {
  const sorted = [...packages].sort((a, b) => b.serviceFrom.localeCompare(a.serviceFrom));
  return (
    sorted.find((p) => p.serviceFrom <= today && (!p.serviceTo || p.serviceTo >= today)) ?? sorted.find((p) => p.serviceFrom <= today) ?? sorted[0] ?? null
  );
}
