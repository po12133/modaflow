import { HttpStatus } from '@nestjs/common';
import { AppError } from '../common/app-error.js';
import { RecognitionError } from './garment-recognizer.js';

export const aiNotConfigured = () =>
  new AppError(HttpStatus.SERVICE_UNAVAILABLE, 'AI_NOT_CONFIGURED', 'El análisis con IA todavía no está disponible. Registra la prenda manualmente.');

export const imageMissing = () => new AppError(HttpStatus.NOT_FOUND, 'IMAGE_NOT_FOUND', 'Una de las fotos ya no está disponible.');

export const analysisInProgress = () => new AppError(HttpStatus.CONFLICT, 'ANALYSIS_IN_PROGRESS', 'El análisis de estas fotos ya está en curso.');

export const failureCode = (error: unknown) => (error instanceof RecognitionError ? error.code : 'AI_UNAVAILABLE');

export function recognitionFailure(error: unknown) {
  if (error instanceof RecognitionError && error.code === 'AI_INVALID_RESPONSE') {
    return new AppError(
      HttpStatus.BAD_GATEWAY,
      'AI_INVALID_RESPONSE',
      'La IA no pudo analizar estas fotos. No se descontó ningún crédito; prueba con otra foto o completa los datos manualmente.',
    );
  }
  return new AppError(
    HttpStatus.SERVICE_UNAVAILABLE,
    'AI_UNAVAILABLE',
    'El servicio de IA no respondió. No se descontó ningún crédito; intenta de nuevo o completa los datos manualmente.',
  );
}
