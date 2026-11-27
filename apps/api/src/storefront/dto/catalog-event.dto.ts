import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

export const CATALOG_EVENT_TYPES = ['PAGE_VIEW', 'PRODUCT_VIEW', 'ADD_TO_CART', 'WHATSAPP_CLICK'] as const;

export class CatalogEventDto {
  @ApiProperty({ enum: CATALOG_EVENT_TYPES }) @IsIn(CATALOG_EVENT_TYPES) type!: (typeof CATALOG_EVENT_TYPES)[number];

  @ApiProperty({ description: 'Identificador anónimo guardado en el navegador del visitante' })
  @Matches(/^[A-Za-z0-9-]{8,40}$/)
  visitorId!: string;

  @ApiPropertyOptional({ description: 'Prenda vista, agregada o consultada' })
  @IsOptional()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  @MaxLength(160)
  productSlug?: string;

  @ApiPropertyOptional({ description: 'Sitio externo desde el que llegó (sin rutas propias)' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  referrer?: string;

  @ApiPropertyOptional({ example: 'instagram' })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  utmSource?: string;
}
