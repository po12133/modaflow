import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, Matches, MaxLength } from 'class-validator';

export class SiteVisitDto {
  @ApiProperty({ example: '/terminos' }) @IsString() @MaxLength(200) path!: string;
  @ApiProperty() @Matches(/^[A-Za-z0-9-]{8,40}$/) visitorId!: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(500) referrer?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(60) utmSource?: string;
}
