const PLAN_CODE = /^[a-z0-9-]{1,40}$/;

export function parsePlanCode(raw: string | string[] | null | undefined): string | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return value && PLAN_CODE.test(value) ? value : null;
}

export const subscriptionPathFor = (code: string) => `/dashboard/suscripcion?plan=${code}#plan-${code}`;
