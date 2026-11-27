import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, Length, MaxLength } from 'class-validator';
import { NormalizeEmail, Trim, TrimToNull } from '../common/validation.js';

export class SupportMessageDto {
  @ApiProperty({ example: 'No puedo subir fotos' })
  @Trim()
  @IsString()
  @Length(3, 120, { message: 'Escribe un asunto de 3 a 120 caracteres.' })
  subject!: string;

  @ApiProperty({ example: 'Al registrar una prenda me sale un error...' })
  @Trim()
  @IsString()
  @Length(10, 2000, { message: 'Escribe tu mensaje (mínimo 10 caracteres).' })
  message!: string;
}

export class ContactMessageDto extends SupportMessageDto {
  @ApiProperty({ example: 'Ana Pérez' })
  @Trim()
  @IsString()
  @Length(2, 80, { message: 'Escribe tu nombre.' })
  name!: string;

  @ApiProperty({ example: 'ana@correo.com' })
  @NormalizeEmail()
  @IsEmail({}, { message: 'Ingresa un correo válido.' })
  @MaxLength(254)
  email!: string;

  @ApiPropertyOptional({ nullable: true, example: '+59170000000' })
  @IsOptional()
  @TrimToNull()
  @IsString()
  @MaxLength(30)
  phone?: string | null;

  @ApiPropertyOptional({ description: 'Campo trampa para bots: debe llegar vacío' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  website?: string;
}
