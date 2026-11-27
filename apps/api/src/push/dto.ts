import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, Length, MaxLength } from 'class-validator';

export class PushDeviceDto {
  @ApiProperty({ description: 'Token de Firebase Cloud Messaging del navegador' }) @IsString() @Length(20, 512) token!: string;
  @ApiPropertyOptional({ description: 'Navegador del dispositivo, para reconocerlo' }) @IsOptional() @IsString() @MaxLength(300) userAgent?: string;
}
