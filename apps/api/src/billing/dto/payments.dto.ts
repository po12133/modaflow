import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, IsUUID, Matches } from 'class-validator';

export const PLATFORM_METHODS = ['QR', 'TRANSFER'] as const;

export class CreatePaymentRequestDto {
  @ApiProperty({ example: 'pro' }) @IsString() @Matches(/^[a-z0-9_-]{2,32}$/) planCode!: string;
  @ApiProperty({ enum: PLATFORM_METHODS }) @IsIn(PLATFORM_METHODS) method!: (typeof PLATFORM_METHODS)[number];
}

export class PaymentInfoQueryDto {
  @ApiPropertyOptional({ example: 'basico', description: 'Plan a contratar: muestra el QR de la versión que se le cobraría a esta tienda' }) @IsOptional() @IsString() @Matches(/^[a-z0-9-]{2,32}$/) plan?: string;
  @ApiPropertyOptional({ format: 'uuid', description: 'Solicitud de pago: muestra el QR de la versión de esa solicitud' }) @IsOptional() @IsUUID() request?: string;
}
