import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, IsUUID, Matches } from 'class-validator';
import { DISCOUNT_CHOICE_PATTERN } from '../discount-choice.js';

export const PLATFORM_METHODS = ['QR', 'TRANSFER'] as const;

export class CreatePaymentRequestDto {
  @ApiProperty({ example: 'pro' }) @IsString() @Matches(/^[a-z0-9_-]{2,32}$/) planCode!: string;
  @ApiProperty({ enum: PLATFORM_METHODS }) @IsIn(PLATFORM_METHODS) method!: (typeof PLATFORM_METHODS)[number];
  @ApiPropertyOptional({ example: 'none', description: 'Descuento elegido: none, promo:<id> o grant:<id>. Sin valor se aplica el mayor' })
  @IsOptional()
  @Matches(DISCOUNT_CHOICE_PATTERN, { message: 'Elige un descuento válido.' })
  discount?: string;
}

export class ChangePaymentMethodDto {
  @ApiProperty({ enum: PLATFORM_METHODS }) @IsIn(PLATFORM_METHODS) method!: (typeof PLATFORM_METHODS)[number];
}

export class PaymentInfoQueryDto {
  @ApiPropertyOptional({ example: 'basico', description: 'Plan a contratar: muestra el QR de la versión que se le cobraría a esta tienda' })
  @IsOptional()
  @IsString()
  @Matches(/^[a-z0-9-]{2,32}$/)
  plan?: string;
  @ApiPropertyOptional({ format: 'uuid', description: 'Solicitud de pago: muestra el QR de la versión de esa solicitud' })
  @IsOptional()
  @IsUUID()
  request?: string;
}

export class RedeemCodeDto {
  @ApiProperty({ example: 'VERANO26', description: 'Código de descuento o código de invitación de otra tienda' })
  @IsString()
  @Matches(/^\s*[A-Za-z0-9_-]{3,30}\s*$/, { message: 'Escribe un código válido: letras, números, guion o guion bajo.' })
  code!: string;
}

export class SchedulePlanChangeDto {
  @ApiProperty({ example: 'basico', description: 'Plan más barato al que se pasará la tienda cuando venza su plan actual' })
  @IsString()
  @Matches(/^[a-z0-9_-]{2,32}$/)
  planCode!: string;
}
