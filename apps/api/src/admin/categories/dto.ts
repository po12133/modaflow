import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsOptional, IsString, Length, Max, Min } from 'class-validator';
import { Trim } from '../../common/validation.js';

const NAME_LENGTH = { message: 'El nombre de la categoría debe tener entre 2 y 60 caracteres.' };

export class CreateCategoryDto {
  @ApiProperty({ example: 'Lencería' }) @Trim() @IsString() @Length(2, 60, NAME_LENGTH) name!: string;
  @ApiPropertyOptional({ example: 10, description: 'Orden en las listas (menor primero)' }) @IsOptional() @IsInt() @Min(0) @Max(9999) sortOrder?: number;
}

export class UpdateCategoryDto {
  @ApiPropertyOptional({ example: 'Ropa interior' }) @Trim() @IsOptional() @IsString() @Length(2, 60, NAME_LENGTH) name?: string;
  @ApiPropertyOptional({ example: 10 }) @IsOptional() @IsInt() @Min(0) @Max(9999) sortOrder?: number;
  @ApiPropertyOptional({ description: 'false = deja de ofrecerse a las tiendas; los productos que ya la usan la conservan' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
