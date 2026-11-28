import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsInt, IsOptional, IsString, IsUUID, Length, Matches, Max, MaxLength, Min, ValidateNested } from 'class-validator';
import { Trim, TrimToNull } from '../common/validation.js';
import { MAX_IMAGES_PER_PRODUCT } from '../images/image-processing.js';
import { MONEY, SKU, SKU_MESSAGE, toMoneyString, toUpper, VariantInputDto } from './dto-fields.js';

class VariantUpdateDto {
  @ApiProperty()
  @IsUUID('4')
  id!: string;

  @ApiPropertyOptional({ nullable: true })
  @TrimToNull()
  @IsOptional()
  @IsString()
  @MaxLength(20)
  size?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @TrimToNull()
  @IsOptional()
  @IsString()
  @MaxLength(40)
  color?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(toUpper)
  @Matches(SKU, { message: SKU_MESSAGE })
  sku?: string;
}

class ImagesUpdateDto {
  @ApiProperty({ type: [String], description: 'Fotos finales en orden; las que falten se eliminan' })
  @IsArray()
  @ArrayMaxSize(MAX_IMAGES_PER_PRODUCT, { message: `Cada prenda puede tener hasta ${MAX_IMAGES_PER_PRODUCT} fotos.` })
  @IsUUID('4', { each: true })
  imageIds!: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID('4')
  primaryImageId?: string;
}

/** Partial update. Stock is never edited here: use inventory movements. */
export class UpdateProductDto {
  @ApiPropertyOptional() @Trim() @IsOptional() @IsString() @Length(2, 120) name?: string;
  @ApiPropertyOptional({ nullable: true }) @TrimToNull() @IsOptional() @IsString() @MaxLength(500) description?: string | null;
  @ApiPropertyOptional({ nullable: true }) @TrimToNull() @IsOptional() @IsString() @MaxLength(60) garmentType?: string | null;
  @ApiPropertyOptional({ nullable: true }) @TrimToNull() @IsOptional() @IsString() @MaxLength(40) color?: string | null;
  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(5)
  @IsString({ each: true })
  @MaxLength(40, { each: true })
  secondaryColors?: string[];
  @ApiPropertyOptional({ nullable: true }) @TrimToNull() @IsOptional() @IsString() @MaxLength(60) style?: string | null;
  @ApiPropertyOptional({ nullable: true }) @TrimToNull() @IsOptional() @IsString() @MaxLength(60) brand?: string | null;
  @ApiPropertyOptional({ nullable: true }) @IsOptional() @IsUUID('4') categoryId?: string | null;
  @ApiPropertyOptional({ type: [String], description: 'Reemplaza las etiquetas' })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @MaxLength(40, { each: true })
  tags?: string[];
  @ApiPropertyOptional({ example: '69.00' })
  @IsOptional()
  @Transform(toMoneyString)
  @Matches(MONEY, { message: 'Ingresa un precio válido, por ejemplo 69 o 69.50.' })
  salePrice?: string;
  @ApiPropertyOptional({ nullable: true })
  @Transform(({ value }: { value: unknown }) => (value === '' ? null : toMoneyString({ value })))
  @IsOptional()
  @Matches(MONEY, { message: 'Ingresa un precio de compra válido o déjalo vacío.' })
  purchasePrice?: string | null;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(10_000) lowStockThreshold?: number;
  @ApiPropertyOptional() @IsOptional() @Transform(toUpper) @Matches(SKU, { message: SKU_MESSAGE }) sku?: string;

  @ApiPropertyOptional({ type: ImagesUpdateDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => ImagesUpdateDto)
  images?: ImagesUpdateDto;

  @ApiPropertyOptional({ type: [VariantUpdateDto], description: 'Cambiar talla, color o código de variantes existentes' })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => VariantUpdateDto)
  variantsUpdate?: VariantUpdateDto[];

  @ApiPropertyOptional({ type: [VariantInputDto], description: 'Nuevas variantes con su stock inicial' })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => VariantInputDto)
  variantsAdd?: VariantInputDto[];
}
