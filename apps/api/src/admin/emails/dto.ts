import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsIn, IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import { PageQueryDto } from '../../common/page-query.dto.js';

export const EMAIL_LOG_STATUSES = ['SENT', 'FAILED', 'SKIPPED', 'DISABLED'] as const;

export class EmailLogsQueryDto extends PageQueryDto {
  @ApiPropertyOptional() @IsOptional() @Matches(/^[A-Z_]{2,40}$/) kind?: string;
  @ApiPropertyOptional({ enum: EMAIL_LOG_STATUSES }) @IsOptional() @IsIn(EMAIL_LOG_STATUSES) status?: (typeof EMAIL_LOG_STATUSES)[number];
  @ApiPropertyOptional({ description: 'Correo del destinatario' }) @IsOptional() @IsString() @MaxLength(254) search?: string;
}

export class EmailKindParamDto {
  @ApiProperty({ example: 'WELCOME' }) @Matches(/^[A-Z_]{2,40}$/) kind!: string;
}

export class ToggleEmailKindDto {
  @ApiProperty() @IsBoolean() enabled!: boolean;
}
