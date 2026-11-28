export const isoDay = (value: Date | null) => (value ? value.toISOString().slice(0, 10) : null);

export function qrUsable(key: string | null, expiresOn: Date | null, today: string): key is string {
  return Boolean(key) && (!expiresOn || isoDay(expiresOn)! >= today);
}

export function isRealDay(value: string): boolean {
  return /^20\d{2}-\d{2}-\d{2}$/.test(value) && new Date(`${value}T00:00:00.000Z`).toISOString().slice(0, 10) === value;
}
