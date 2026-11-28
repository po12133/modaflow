import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';
import type { TenantContext } from '../common/request-context.js';
import { CurrentTenant, TenantScoped } from '../tenancy/decorators.js';
import { CategoriesService } from './categories.service.js';
import { RequireActiveSubscription } from '../subscriptions/subscription.guard.js';

class TagQueryDto {
  @ApiPropertyOptional({ example: 'manga' })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  search?: string;
}

export class CategoryDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty() sortOrder!: number;
  @ApiProperty({ description: 'Productos activos en la categoría' }) productCount!: number;
}

class TagDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
}

@ApiTags('categories')
@RequireActiveSubscription()
@TenantScoped()
@Controller()
export class CategoriesController {
  constructor(private readonly categories: CategoriesService) {}

  @Get('categories')
  @ApiOperation({ summary: 'Categorías activas (lista global definida por ModaFlow) con los productos de la tienda en cada una' })
  @ApiOkResponse({ type: [CategoryDto] })
  list(@CurrentTenant() tenant: TenantContext) {
    return this.categories.list(tenant.tenantId);
  }

  @Get('tags')
  @ApiOperation({ summary: 'Etiquetas de la tienda (autocompletado)' })
  @ApiOkResponse({ type: [TagDto] })
  tags(@CurrentTenant() tenant: TenantContext, @Query() query: TagQueryDto) {
    return this.categories.searchTags(tenant.tenantId, query.search);
  }
}
