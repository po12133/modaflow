import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { TenantContext } from '../common/request-context.js';
import { CurrentTenant, TenantRoles, TenantScoped } from '../tenancy/decorators.js';
import { DiscountOptionsService } from './discount-options.service.js';
import { DiscountsService } from './discounts.service.js';
import { RedeemCodeDto } from './dto/payments.dto.js';
import { BlockedInDemo } from '../demo/demo.guard.js';

@ApiTags('subscription payments')
@TenantScoped()
@Controller('subscription/discounts')
export class DiscountsController {
  constructor(
    private readonly discounts: DiscountsService,
    private readonly options: DiscountOptionsService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Descuentos de la tienda y su código para invitar a otras tiendas' })
  view(@CurrentTenant() t: TenantContext) {
    return this.discounts.view(t.tenantId);
  }

  @Get('options')
  @ApiOperation({ summary: 'Descuentos que la tienda puede elegir al pagar cada plan, con el importe que deja cada uno' })
  discountOptions(@CurrentTenant() t: TenantContext) {
    return this.options.forPlans(t.tenantId);
  }

  @BlockedInDemo()
  @Post('redeem')
  @TenantRoles('OWNER')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @ApiOperation({ summary: 'Canjear un código de descuento o el código de invitación de otra tienda' })
  redeem(@CurrentTenant() t: TenantContext, @Body() dto: RedeemCodeDto) {
    return this.discounts.redeem(t.tenantId, dto.code);
  }

  @BlockedInDemo()
  @Delete(':id')
  @TenantRoles('OWNER')
  @ApiOperation({ summary: 'Quitar un código de descuento aplicado que todavía no se usó en un pago' })
  remove(@CurrentTenant() t: TenantContext, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.discounts.remove(t.tenantId, id);
  }
}
