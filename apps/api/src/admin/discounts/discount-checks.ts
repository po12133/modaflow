import { HttpStatus } from '@nestjs/common';
import { validTerms, type DiscountTerms } from '../../billing/discount-rules.js';
import { isRealDay } from '../../billing/qr-validity.js';
import { AppError } from '../../common/app-error.js';

export const invalidDiscount = (field: string, message: string) =>
  new AppError(HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR', message, { errors: { [field]: [message] } });

export function checkTerms(t: DiscountTerms) {
  const problem = validTerms(t);
  if (problem) throw invalidDiscount('value', problem);
}

export function checkRange(startsOn: string | null | undefined, endsOn: string | null | undefined, today: string) {
  if (startsOn && !isRealDay(startsOn)) throw invalidDiscount('startsOn', 'Fecha de inicio no válida.');
  if (endsOn && !isRealDay(endsOn)) throw invalidDiscount('endsOn', 'Fecha de fin no válida.');
  if (startsOn && endsOn && endsOn < startsOn) throw invalidDiscount('endsOn', 'La fecha de fin debe ser igual o posterior a la de inicio.');
  if (endsOn && endsOn < today) throw invalidDiscount('endsOn', 'La fecha de fin ya pasó.');
}

export const dbDay = (day: string | null | undefined) => (day ? new Date(`${day}T00:00:00Z`) : null);
