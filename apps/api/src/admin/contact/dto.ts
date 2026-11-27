import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Max, Min } from 'class-validator';

export const CONTACT_STATUSES = ['NEW', 'ATTENDED'] as const;
export const CONTACT_SOURCES = ['PUBLIC', 'CUSTOMER'] as const;

export class ListContactMessagesDto {
  @ApiPropertyOptional({ enum: CONTACT_STATUSES }) @IsOptional() @IsIn(CONTACT_STATUSES) status?: (typeof CONTACT_STATUSES)[number];
  @ApiPropertyOptional({ enum: CONTACT_SOURCES }) @IsOptional() @IsIn(CONTACT_SOURCES) source?: (typeof CONTACT_SOURCES)[number];
  @ApiPropertyOptional({ default: 1 }) @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(10_000) page?: number;
}

export class SetContactStatusDto {
  @ApiProperty({ enum: CONTACT_STATUSES }) @IsIn(CONTACT_STATUSES) status!: (typeof CONTACT_STATUSES)[number];
}
