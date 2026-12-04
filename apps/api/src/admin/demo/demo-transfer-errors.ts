import { HttpStatus } from '@nestjs/common';
import { AppError } from '../../common/app-error.js';

const KNOWN: [string, AppError][] = [
  ['DEMO_ALREADY_EXISTS', new AppError(HttpStatus.CONFLICT, 'DEMO_ALREADY_EXISTS', 'Ya existe otra tienda demo aquí. Quítale la marca antes de importar.')],
  ['DEMO_TENANT_TAKEN', new AppError(HttpStatus.CONFLICT, 'DEMO_IMPORT_CONFLICT', 'La tienda del archivo ya existe aquí y no es una demo.')],
  ['DEMO_EMAIL_TAKEN', new AppError(HttpStatus.CONFLICT, 'DEMO_IMPORT_CONFLICT', 'El correo de la cuenta demo ya tiene otra tienda aquí.')],
  ['stores_slug_key', new AppError(HttpStatus.CONFLICT, 'DEMO_IMPORT_CONFLICT', 'Otra tienda ya usa la dirección del catálogo de la demo.')],
  ['stores_public_code_key', new AppError(HttpStatus.CONFLICT, 'DEMO_IMPORT_CONFLICT', 'Otra tienda ya usa el código público de la demo.')],
];

export function importFailure(error: unknown): Error {
  if (error instanceof AppError) return error;
  const message = error instanceof Error ? error.message : String(error);
  return KNOWN.find(([needle]) => message.includes(needle))?.[1] ?? (error instanceof Error ? error : new Error(message));
}
