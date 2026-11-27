import { HttpStatus } from '@nestjs/common';
import { AppError } from '../common/app-error.js';
import type { CartDto } from './dto.js';
import { cashChange, computeSale, SaleRuleError, type SaleTotals, toCents } from './sale-math.js';
import type { PricedLine } from './sale-views.js';

export function ruleError(error: unknown) {
  if (error instanceof SaleRuleError) {
    return new AppError(HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR', error.message, { errors: { [error.field]: [error.message] } });
  }
  return error;
}

export const unavailable = (index: number) =>
  new AppError(HttpStatus.CONFLICT, 'PRODUCT_UNAVAILABLE', 'Una de las prendas ya no está disponible. Quítala de la venta.', { index });

export const saleNotFound = () => new AppError(HttpStatus.NOT_FOUND, 'SALE_NOT_FOUND', 'No se encontró la venta.');

export const receiptNotFound = () => new AppError(HttpStatus.NOT_FOUND, 'RECEIPT_NOT_FOUND', 'Este comprobante no existe o el enlace fue desactivado.');

export function insufficientStock(line: PricedLine) {
  const { stock, productName, size, id } = line.variant;
  return new AppError(
    HttpStatus.CONFLICT,
    'INSUFFICIENT_STOCK',
    `Solo hay ${stock} ${stock === 1 ? 'unidad' : 'unidades'} de ${productName}${size ? ` (${size})` : ''}.`,
    { variantId: id, available: stock },
  );
}

export function assertUniqueVariants(dto: CartDto) {
  const seen = new Set<string>();
  dto.items.forEach((item, i) => {
    if (seen.has(item.variantId)) {
      throw new AppError(HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR', 'Revisa los datos ingresados.', {
        errors: { [`items.${i}.variantId`]: ['Esta prenda ya está en la venta: cambia su cantidad.'] },
      });
    }
    seen.add(item.variantId);
  });
}

export function computeTotals(lines: PricedLine[], dto: CartDto): SaleTotals {
  try {
    return computeSale(
      lines.map((l) => ({ unitPriceCents: toCents(l.variant.salePrice), quantity: l.quantity, discount: l.discount ?? null })),
      dto.discount ?? null,
    );
  } catch (error) {
    throw ruleError(error);
  }
}

export function changeFor(dto: CartDto, totals: SaleTotals) {
  if (dto.paymentMethod !== 'CASH' || !dto.amountReceived) return null;
  try {
    return cashChange(totals.totalCents, dto.amountReceived);
  } catch (error) {
    throw ruleError(error);
  }
}

export function previewIssues(lines: PricedLine[]) {
  return lines.flatMap((l, i) => {
    if (l.variant.productStatus !== 'ACTIVE')
      return [{ index: i, variantId: l.variant.id, code: 'PRODUCT_UNAVAILABLE', message: `${l.variant.productName} ya no está disponible.` }];
    if (l.variant.stock < l.quantity) {
      return [
        {
          index: i,
          variantId: l.variant.id,
          code: 'INSUFFICIENT_STOCK',
          available: l.variant.stock,
          message: `Solo hay ${l.variant.stock} de ${l.variant.productName}.`,
        },
      ];
    }
    return [];
  });
}
