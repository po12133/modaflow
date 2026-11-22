export function dayAfter(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function dueText(daysLeft: number): string {
  if (daysLeft < -1) return `Venció hace ${-daysLeft} días`;
  if (daysLeft === -1) return "Venció ayer";
  if (daysLeft === 0) return "Vence hoy";
  if (daysLeft === 1) return "Vence mañana";
  return `Vence en ${daysLeft} días`;
}
