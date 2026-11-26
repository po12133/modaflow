import { Body, Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { TenantContext } from '../common/request-context.js';
import { CurrentTenant, TenantRoles, TenantScoped } from '../tenancy/decorators.js';
import { DiscountsService } from './discounts.service.js';
import { RedeemCodeDto } from './dto/payments.dto.js';

@ApiTags('subscription payments')
@TenantScoped()
@Controller('subscription/discounts')
export class DiscountsController {
  constructor(private readonly discounts: DiscountsService) {}

  @Get()
  @ApiOperation({ summary: 'Descuentos de la tienda y su código para invitar a otras tiendas' })
  view(@CurrentTenant() t: TenantContext) {
    return this.discounts.view(t.tenantId);
  }

  @Post('redeem')
  @TenantRoles('OWNER')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({ summary: 'Canjear un código de descuento o el código de invitación de otra tienda' })
  redeem(@CurrentTenant() t: TenantContext, @Body() dto: RedeemCodeDto) {
    return this.discounts.redeem(t.tenantId, dto.code);
  }
}
