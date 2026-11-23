const parse = (date: string) => new Date(`${date}T00:00:00Z`);
const format = (d: Date) => d.toISOString().slice(0, 10);

export function addDays(date: string, days: number): string {
  const d = parse(date);
  d.setUTCDate(d.getUTCDate() + days);
  return format(d);
}

export function addMonths(date: string, months: number): string {
  const d = parse(date);
  const day = d.getUTCDate();
  const target = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + months, 1));
  const last = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(day, last));
  return format(target);
}

export const daysBetween = (from: string, to: string) => Math.round((parse(to).getTime() - parse(from).getTime()) / 86_400_000);

export function nextPeriod(from: string, to: string, repeatMonths: number | null): { from: string; to: string } {
  const start = addDays(to, 1);
  return { from: start, to: repeatMonths ? addDays(addMonths(start, repeatMonths), -1) : addDays(start, daysBetween(from, to)) };
}

export function dueText(daysLeft: number, verb = "Vence"): string {
  const past = verb === "Vence" ? "Venció" : "Se debía pagar";
  if (daysLeft < -1) return `${past} hace ${-daysLeft} días`;
  if (daysLeft === -1) return `${past} ayer`;
  if (daysLeft === 0) return `${verb} hoy`;
  if (daysLeft === 1) return `${verb} mañana`;
  return `${verb} en ${daysLeft} días`;
}
