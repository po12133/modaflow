export const TRAFFIC_SOURCES = ['DIRECT', 'WHATSAPP', 'INSTAGRAM', 'FACEBOOK', 'TIKTOK', 'GOOGLE', 'OTHER'] as const;
export type TrafficSource = (typeof TRAFFIC_SOURCES)[number];

export const DEVICES = ['MOBILE', 'TABLET', 'DESKTOP'] as const;
export type Device = (typeof DEVICES)[number];

const SOURCE_HINTS: [TrafficSource, RegExp][] = [
  ['WHATSAPP', /whatsapp|wa\.me/],
  ['INSTAGRAM', /instagram|^ig$/],
  ['FACEBOOK', /facebook|fb\.|^fb$|messenger/],
  ['TIKTOK', /tiktok/],
  ['GOOGLE', /google/],
];

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp\/|headless|lighthouse|monitor/i;

function hostOf(referrer: string): string | null {
  try {
    return new URL(referrer).hostname.toLowerCase();
  } catch {
    return null;
  }
}

/** Where a visit came from: the utm_source tag wins over the referring site; no referrer means a direct visit. */
export function trafficSource(referrer: string | null | undefined, utmSource: string | null | undefined, ownHost: string | null): TrafficSource {
  const hint = (utmSource ?? '').trim().toLowerCase() || (referrer ? hostOf(referrer) : null);
  if (!hint || (ownHost && hint === ownHost.toLowerCase())) return 'DIRECT';
  return SOURCE_HINTS.find(([, pattern]) => pattern.test(hint))?.[0] ?? 'OTHER';
}

export function deviceOf(userAgent: string | null | undefined): Device {
  const ua = userAgent ?? '';
  if (/ipad|tablet|(android(?!.*mobile))/i.test(ua)) return 'TABLET';
  if (/mobi|iphone|android/i.test(ua)) return 'MOBILE';
  return 'DESKTOP';
}

/** Crawlers and link previews (WhatsApp, Facebook) are not visits. */
export function isBot(userAgent: string | null | undefined): boolean {
  return !userAgent || BOT.test(userAgent);
}
