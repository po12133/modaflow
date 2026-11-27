import { HttpStatus } from '@nestjs/common';
import { AppError } from '../common/app-error.js';
import { Prisma } from '../generated/prisma/client.js';

export const productNotFound = () => new AppError(HttpStatus.NOT_FOUND, 'PRODUCT_NOT_FOUND', 'No se encontró el producto.');

export const invalidPrice = () =>
  new AppError(HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR', 'Revisa los datos ingresados.', {
    errors: { salePrice: ['El precio de venta debe ser mayor a 0.'] },
  });

export const duplicateVariant = () => new AppError(HttpStatus.CONFLICT, 'DUPLICATE_VARIANT', 'Hay tallas/colores repetidos en la prenda.');

export const productLimitReached = (max: number, used: number, planName: string) =>
  new AppError(
    HttpStatus.FORBIDDEN,
    'PLAN_LIMIT_REACHED',
    `Alcanzaste el límite de ${max} productos de tu plan ${planName}. Elimina productos que ya no vendes o cambia de plan.`,
    { limit: 'products', max, used },
  );

export function mapWriteError(error: unknown) {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
    if (JSON.stringify(error.meta ?? {}).includes('sku')) return new AppError(HttpStatus.CONFLICT, 'SKU_TAKEN', 'Ese código ya está en uso en tu tienda.');
    return duplicateVariant();
  }
  return error;
}
