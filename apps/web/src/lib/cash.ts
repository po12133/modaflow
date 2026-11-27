import { toCents } from "./sale-math";

const BILLS_CENTS = [5000, 10000, 20000];

export interface CashState {
  invalid: boolean;
  changeCents: number | null;
}

export function parseReceived(received: string): number | null {
  if (!received.trim()) return null;
  try {
    return toCents(received);
  } catch {
    return -1;
  }
}

export function cashState(received: string, totalCents: number): CashState {
  const receivedCents = parseReceived(received);
  if (receivedCents === null) return { invalid: false, changeCents: null };
  if (receivedCents < totalCents) return { invalid: true, changeCents: null };
  return { invalid: false, changeCents: receivedCents - totalCents };
}

export function cashShortcuts(totalCents: number): number[] {
  return [totalCents, ...BILLS_CENTS].filter((v, i, all) => v >= totalCents && all.indexOf(v) === i);
}
