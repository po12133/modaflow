import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min } from 'class-validator';
import { TrimToNull } from '../common/validation.js';

export const MONEY = /^\d{1,9}(\.\d{1,2})?$/;
export const toMoneyString = ({ value }: { value: unknown }): unknown => {
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  if (typeof value === 'string') return value.trim().replace(',', '.');
  return value;
};
export const SKU = /^[A-Za-z0-9][A-Za-z0-9._-]{1,47}$/;
export const SKU_MESSAGE = 'El código solo puede tener letras, números, puntos, guiones y guiones bajos (2 a 48 caracteres).';
export const toUpper = ({ value }: { value: unknown }): unknown => (typeof value === 'string' ? value.trim().toUpperCase() : value);

export class VariantInputDto {
  @ApiPropertyOptional({ example: 'M', nullable: true, description: 'Vacío para talla única' })
  @TrimToNull()
  @IsOptional()
  @IsString()
  @MaxLength(20)
  size?: string | null;

  @ApiPropertyOptional({ example: 'Rojo', nullable: true, description: 'Vacío = color del producto' })
  @TrimToNull()
  @IsOptional()
  @IsString()
  @MaxLength(40)
  color?: string | null;

  @ApiProperty({ example: 3, description: 'Stock inicial (se registra como movimiento "Entrada inicial")' })
  @Type(() => Number)
  @IsInt({ message: 'La cantidad debe ser un número entero.' })
  @Min(0, { message: 'La cantidad no puede ser negativa.' })
  @Max(100_000)
  quantity!: number;

  @ApiPropertyOptional({ example: 'P00012-M', description: 'Se genera automáticamente si se omite' })
  @IsOptional()
  @Transform(toUpper)
  @Matches(SKU, { message: SKU_MESSAGE })
  sku?: string;
}
