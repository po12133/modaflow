import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsIn, IsInt, IsOptional, IsString, IsUUID, Length, Matches, Max, MaxLength, Min } from 'class-validator';
import { Trim, TrimToNull } from '../../common/validation.js';

const DATE = /^\d{4}-\d{2}-\d{2}$/;
export const DISCOUNT_KINDS = ['PERCENT', 'AMOUNT'] as const;
const emptyToNull = () => Transform(({ value }: { value: unknown }) => (value === '' ? null : value));

class DiscountTermsDto {
  @ApiProperty({ enum: DISCOUNT_KINDS, description: 'PERCENT: value es el porcentaje (1-99). AMOUNT: value son centavos.' })
  @IsIn(DISCOUNT_KINDS, { message: 'Elige porcentaje o monto fijo.' })
  kind!: (typeof DISCOUNT_KINDS)[number];
  @ApiProperty({ example: 20 }) @Type(() => Number) @IsInt() @Min(1) @Max(10_000_000) value!: number;
}

export class CreatePlanDiscountDto extends DiscountTermsDto {
  @ApiProperty({ example: 'Promo de verano' }) @Trim() @IsString() @Length(3, 80) label!: string;
  @ApiProperty({ example: '2026-12-01' }) @Matches(DATE, { message: 'Fecha de inicio no válida.' }) startsOn!: string;
  @ApiProperty({ example: '2026-12-31' }) @Matches(DATE, { message: 'Fecha de fin no válida.' }) endsOn!: string;
  @ApiPropertyOptional() @IsOptional() @Trim() @IsString() @MaxLength(500) reason?: string;
}

export class CreateDiscountCodeDto extends DiscountTermsDto {
  @ApiProperty({ example: 'VERANO26' })
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim().toUpperCase() : value))
  @Matches(/^[A-Z0-9_-]{3,30}$/, { message: 'El código usa de 3 a 30 letras, números, guion o guion bajo.' })
  code!: string;
  @ApiPropertyOptional({ nullable: true }) @IsOptional() @TrimToNull() @IsString() @MaxLength(120) description?: string | null;
  @ApiPropertyOptional({ nullable: true, format: 'uuid', description: 'Solo para este plan; vacío = cualquier plan de pago' })
  @IsOptional()
  @emptyToNull()
  @IsUUID()
  planId?: string | null;
  @ApiPropertyOptional({ nullable: true, description: 'Pagos con descuento por tienda; vacío = todos los pagos' })
  @IsOptional()
  @emptyToNull()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(120)
  maxPayments?: number | null;
  @ApiPropertyOptional({ nullable: true, description: 'Tiendas que pueden usarlo; vacío = sin límite' })
  @IsOptional()
  @emptyToNull()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(1_000_000)
  maxRedemptions?: number | null;
  @ApiPropertyOptional({ nullable: true }) @IsOptional() @emptyToNull() @Matches(DATE, { message: 'Fecha de inicio no válida.' }) startsOn?: string | null;
  @ApiPropertyOptional({ nullable: true }) @IsOptional() @emptyToNull() @Matches(DATE, { message: 'Fecha de fin no válida.' }) endsOn?: string | null;
}

export class SetCodeActiveDto {
  @ApiProperty() @IsBoolean() isActive!: boolean;
}
