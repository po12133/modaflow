import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsUUID } from 'class-validator';
import type { DemoMode } from '../../generated/prisma/enums.js';

export class ConvertDemoDto {
  @ApiProperty({ description: 'Tienda creada solo para la demo (sin pagos registrados)' })
  @IsUUID('4')
  tenantId!: string;
}

export class DemoModeDto {
  @ApiProperty({ enum: ['PREPARING', 'LIVE'], description: 'LIVE la ofrece a los visitantes; PREPARING la oculta y cierra sus sesiones' })
  @IsIn(['PREPARING', 'LIVE'])
  mode!: DemoMode;
}
