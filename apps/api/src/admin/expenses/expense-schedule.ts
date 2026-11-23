import { addDays, addMonths, diffDays, formatLocalDate, parseLocalDate } from '../../common/zoned-time.js';
import { isRealDate } from './expense-math.js';

export type BillingCode = 'ONE_TIME' | 'PREPAID' | 'POSTPAID';
export type StatusCode = 'PAID' | 'PENDING';
type DateInput = string | null | undefined;

export interface ScheduleInput {
  status: StatusCode;
  billing: BillingCode;
  repeatMonths?: number | null;
  remindDays?: number | null;
  spentOn?: DateInput;
  serviceFrom?: DateInput;
  serviceTo?: DateInput;
  dueOn?: DateInput;
  openEnded?: boolean;
}

export interface Schedule {
  status: StatusCode;
  billing: BillingCode;
  repeatMonths: number | null;
  remindDays: number | null;
  spentOn: string | null;
  serviceFrom: string | null;
  serviceTo: string | null;
  dueOn: string | null;
}

export interface FieldError {
  field: string;
  message: string;
}

export const MAX_REPEAT_MONTHS = 24;
export const MAX_REMIND_DAYS = 60;

function dateError(field: string, value: DateInput, missing: string, wrong: string): FieldError | null {
  if (!value) return { field, message: missing };
  return isRealDate(value) ? null : { field, message: wrong };
}

function periodError(s: ScheduleInput, toMissing: string): FieldError | null {
  return (
    dateError('serviceFrom', s.serviceFrom, 'Indica desde qué fecha.', 'Fecha de inicio no válida.') ??
    dateError('serviceTo', s.serviceTo, toMissing, 'Fecha de fin no válida.') ??
    (s.serviceTo! < s.serviceFrom! ? { field: 'serviceTo', message: 'La fecha de fin no puede ser anterior al inicio.' } : null)
  );
}

export function scheduleError(s: ScheduleInput): FieldError | null {
  if (s.status === 'PENDING' && s.billing !== 'POSTPAID') return { field: 'status', message: 'Solo un postpago puede quedar pendiente de pago.' };
  if (s.status === 'PAID') {
    const paid = dateError('spentOn', s.spentOn, 'Indica la fecha de pago.', 'Fecha de pago no válida.');
    if (paid) return paid;
  }
  if (s.billing === 'ONE_TIME') return null;
  if (s.repeatMonths != null && (!Number.isInteger(s.repeatMonths) || s.repeatMonths < 1 || s.repeatMonths > MAX_REPEAT_MONTHS)) {
    return { field: 'repeatMonths', message: 'Elige cada cuánto se repite.' };
  }
  if (s.remindDays != null && (!Number.isInteger(s.remindDays) || s.remindDays < 1 || s.remindDays > MAX_REMIND_DAYS)) {
    return { field: 'remindDays', message: 'Elige con cuántos días de anticipación avisar.' };
  }
  if (s.billing === 'PREPAID' && s.openEnded) return dateError('serviceFrom', s.serviceFrom, 'Indica desde qué fecha.', 'Fecha de inicio no válida.');
  if (s.billing === 'PREPAID') return periodError(s, 'Indica hasta qué fecha cubre el pago (vencimiento).');
  return periodError(s, 'Indica hasta qué fecha (vencimiento de la factura).');
}

export function normalizeSchedule(s: ScheduleInput): Schedule {
  const periodic = s.billing !== 'ONE_TIME';
  const dated = periodic && !s.openEnded;
  return {
    status: s.status,
    billing: s.billing,
    repeatMonths: dated ? (s.repeatMonths ?? null) : null,
    remindDays: dated ? (s.remindDays ?? null) : null,
    spentOn: s.status === 'PAID' ? (s.spentOn ?? null) : null,
    serviceFrom: periodic ? (s.serviceFrom ?? null) : null,
    serviceTo: dated ? (s.serviceTo ?? null) : null,
    dueOn: s.billing === 'POSTPAID' ? (s.serviceTo ?? null) : null,
  };
}

const local = (value: string) => parseLocalDate(value)!;

export function shiftDays(value: string, days: number): string {
  return formatLocalDate(addDays(local(value), days));
}

export function nextPeriod(from: string, to: string, repeatMonths: number | null): { from: string; to: string } {
  const start = addDays(local(to), 1);
  const end = repeatMonths ? addDays(addMonths(start, repeatMonths), -1) : addDays(start, diffDays(local(from), local(to)));
  return { from: formatLocalDate(start), to: formatLocalDate(end) };
}

export function nextBill(s: { serviceFrom: string; serviceTo: string; dueOn: string; repeatMonths: number | null }) {
  const period = nextPeriod(s.serviceFrom, s.serviceTo, s.repeatMonths);
  return { serviceFrom: period.from, serviceTo: period.to, dueOn: shiftDays(period.to, diffDays(local(s.serviceTo), local(s.dueOn))) };
}
