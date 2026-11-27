import { applyDecorators } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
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

const CODE_TYPES = ['DISCOUNT', 'FREE_DAYS', 'FREE_PLAN'] as const;
const optionalInt = (max: number) =>
  applyDecorators(
    IsOptional(),
    emptyToNull(),
    Type(() => Number),
    IsInt(),
    Min(1),
    Max(max),
  );

export class CodeTermsDto {
  @ApiPropertyOptional({ nullable: true }) @IsOptional() @TrimToNull() @IsString() @MaxLength(120) description?: string | null;
  @ApiProperty({ enum: CODE_TYPES, description: 'DISCOUNT: rebaja pagos · FREE_DAYS: suma días al plan actual · FREE_PLAN: regala días o meses de un plan' })
  @IsIn(CODE_TYPES, { message: 'Elige el tipo de código.' })
  type!: (typeof CODE_TYPES)[number];
  @ApiPropertyOptional({ enum: DISCOUNT_KINDS, nullable: true }) @IsOptional() @emptyToNull() @IsIn(DISCOUNT_KINDS) kind?:
    (typeof DISCOUNT_KINDS)[number] | null;
  @ApiPropertyOptional({ nullable: true, example: 20 }) @optionalInt(10_000_000) value?: number | null;
  @ApiPropertyOptional({
    type: [String],
    description: 'DISCOUNT: planes que se pagan con descuento · tiempo gratis: plan actual que debe tener la tienda. Vacío = cualquier plan',
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsUUID('all', { each: true })
  planIds?: string[];
  @ApiPropertyOptional({ nullable: true, format: 'uuid', description: 'FREE_PLAN: plan que se regala' })
  @IsOptional()
  @emptyToNull()
  @IsUUID()
  giftPlanId?: string | null;
  @ApiPropertyOptional({ nullable: true, description: 'Días gratis (FREE_DAYS, o FREE_PLAN por días)' }) @optionalInt(365) giftDays?: number | null;
  @ApiPropertyOptional({ nullable: true, description: 'Meses gratis (FREE_PLAN)' }) @optionalInt(12) giftMonths?: number | null;
  @ApiPropertyOptional({ nullable: true, description: 'DISCOUNT: pagos con descuento por tienda; vacío = todos los pagos' })
  @optionalInt(120)
  maxPayments?: number | null;
  @ApiPropertyOptional({ nullable: true, description: 'DISCOUNT: % de cada pago aprobado con el código para quien lo promociona' })
  @optionalInt(100)
  commissionPercent?: number | null;
  @ApiPropertyOptional({ nullable: true, example: '@ana.moda', description: 'A quién se le paga la comisión (influencer, vendedor…)' })
  @IsOptional()
  @TrimToNull()
  @IsString()
  @MaxLength(120)
  commissionPayee?: string | null;
  @ApiPropertyOptional({ nullable: true, description: 'Tiendas que pueden usarlo; vacío = sin límite' })
  @optionalInt(1_000_000)
  maxRedemptions?: number | null;
  @ApiPropertyOptional({ nullable: true }) @IsOptional() @emptyToNull() @Matches(DATE, { message: 'Fecha de inicio no válida.' }) startsOn?: string | null;
  @ApiPropertyOptional({ nullable: true }) @IsOptional() @emptyToNull() @Matches(DATE, { message: 'Fecha de fin no válida.' }) endsOn?: string | null;
}

export class CreateDiscountCodeDto extends CodeTermsDto {
  @ApiProperty({ example: 'VERANO26' })
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim().toUpperCase() : value))
  @Matches(/^[A-Z0-9_-]{3,30}$/, { message: 'El código usa de 3 a 30 letras, números, guion o guion bajo.' })
  code!: string;
}

export class CreatePromotionDto extends CreatePlanDiscountDto {
  @ApiProperty({ type: [String], description: 'Planes de pago que tienen la promoción (en su versión vigente)' })
  @IsArray()
  @ArrayMinSize(1, { message: 'Elige al menos un plan.' })
  @ArrayMaxSize(20)
  @IsUUID('all', { each: true })
  planIds!: string[];
}

export class SetCodeActiveDto {
  @ApiProperty() @IsBoolean() isActive!: boolean;
}
