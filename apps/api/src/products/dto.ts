import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { Trim, TrimToNull } from '../common/validation.js';
import { MAX_IMAGES_PER_PRODUCT } from '../images/image-processing.js';
import { MONEY, SKU, SKU_MESSAGE, toMoneyString, toUpper, VariantInputDto } from './dto-fields.js';

export { VariantInputDto } from './dto-fields.js';
export * from './list-products.dto.js';
export * from './update-product.dto.js';

class ProductFieldsDto {
  @ApiProperty({ example: 'Blusa roja de manga larga' })
  @Trim()
  @IsString()
  @Length(2, 120, { message: 'El nombre debe tener entre 2 y 120 caracteres.' })
  name!: string;

  @ApiPropertyOptional({ nullable: true })
  @TrimToNull()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string | null;

  @ApiPropertyOptional({ example: 'Blusa', nullable: true, description: 'Tipo de prenda' })
  @TrimToNull()
  @IsOptional()
  @IsString()
  @MaxLength(60)
  garmentType?: string | null;

  @ApiPropertyOptional({ example: 'Rojo', nullable: true, description: 'Color principal' })
  @TrimToNull()
  @IsOptional()
  @IsString()
  @MaxLength(40)
  color?: string | null;

  @ApiPropertyOptional({ type: [String], example: ['Blanco'] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(5)
  @IsString({ each: true })
  @MaxLength(40, { each: true })
  secondaryColors?: string[];

  @ApiPropertyOptional({ example: 'Casual', nullable: true })
  @TrimToNull()
  @IsOptional()
  @IsString()
  @MaxLength(60)
  style?: string | null;

  @ApiPropertyOptional({ example: 'Zara', nullable: true, description: 'Marca de la prenda' })
  @TrimToNull()
  @IsOptional()
  @IsString()
  @MaxLength(60)
  brand?: string | null;

  @ApiPropertyOptional({ nullable: true, description: 'Categoría de la lista global de ModaFlow' })
  @IsOptional()
  @IsUUID('4')
  categoryId?: string | null;

  @ApiPropertyOptional({ type: [String], example: ['casual', 'manga larga'] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @MaxLength(40, { each: true })
  tags?: string[];

  @ApiProperty({ example: '69.00', description: 'Precio de venta en Bs (obligatorio, lo ingresa la vendedora)' })
  @Transform(toMoneyString)
  @Matches(MONEY, { message: 'Ingresa un precio válido, por ejemplo 69 o 69.50.' })
  salePrice!: string;

  @ApiPropertyOptional({ example: '35.00', nullable: true, description: 'Precio de compra en Bs (opcional)' })
  @Transform(({ value }: { value: unknown }) => (value === '' ? null : toMoneyString({ value })))
  @IsOptional()
  @Matches(MONEY, { message: 'Ingresa un precio de compra válido o déjalo vacío.' })
  purchasePrice?: string | null;

  @ApiPropertyOptional({ example: 2, description: 'Alerta de stock bajo (0 = sin alerta)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(10_000)
  lowStockThreshold?: number;

  @ApiPropertyOptional({ example: 'P00012', description: 'Código del producto; se genera si se omite' })
  @IsOptional()
  @Transform(toUpper)
  @Matches(SKU, { message: SKU_MESSAGE })
  sku?: string;
}

export class CreateProductDto extends ProductFieldsDto {
  @ApiPropertyOptional({
    description: 'Id generado por el cliente al iniciar el registro (borrador). Hace idempotente el guardado y agrupa sus fotos.',
  })
  @IsOptional()
  @IsUUID('4')
  id?: string;

  @ApiProperty({ type: [VariantInputDto], description: 'Al menos una variante (talla única para prendas únicas)' })
  @IsArray()
  @ArrayMinSize(1, { message: 'Agrega al menos una talla o la opción talla única.' })
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => VariantInputDto)
  variants!: VariantInputDto[];

  @ApiPropertyOptional({ type: [String], description: 'Fotos subidas para este producto, en orden' })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(MAX_IMAGES_PER_PRODUCT, { message: `Cada prenda puede tener hasta ${MAX_IMAGES_PER_PRODUCT} fotos.` })
  @IsUUID('4', { each: true })
  imageIds?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID('4')
  primaryImageId?: string;

  @ApiPropertyOptional({ description: 'Análisis IA usado para completar el formulario' })
  @IsOptional()
  @IsUUID('4')
  aiAnalysisId?: string;
}
