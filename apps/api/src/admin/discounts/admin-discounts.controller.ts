import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Put, Req } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { clientIp } from '../../common/client-ip.js';
import { CurrentStaff, type StaffContext } from '../auth/staff-context.js';
import { AdminArea, SuperadminOnly } from '../staff-roles.guard.js';
import { AdminDiscountCodesService } from './admin-discount-codes.service.js';
import { AdminPlanDiscountsService } from './admin-plan-discounts.service.js';
import { CodeTermsDto, CreateDiscountCodeDto, CreatePlanDiscountDto, CreatePromotionDto, SetCodeActiveDto } from './dto.js';
import { AdminCodeUsageService } from './admin-code-usage.service.js';

@ApiTags('admin')
@AdminArea()
@Throttle({ default: { limit: 60, ttl: 60_000 } })
@Controller('admin')
export class AdminDiscountsController {
  constructor(
    private readonly codes: AdminDiscountCodesService,
    private readonly planDiscounts: AdminPlanDiscountsService,
    private readonly codeUsage: AdminCodeUsageService,
  ) {}

  @Get('discount-codes')
  @ApiOperation({ summary: 'Códigos de descuento con cuántas tiendas los usaron' })
  list() {
    return this.codes.list();
  }

  @Post('discount-codes')
  @SuperadminOnly()
  @ApiOperation({ summary: 'Crear un código de descuento' })
  create(@Body() dto: CreateDiscountCodeDto, @CurrentStaff() a: StaffContext, @Req() req: Request) {
    return this.codes.create(dto, a.staffId, clientIp(req));
  }

  @Put('discount-codes/:id')
  @SuperadminOnly()
  @ApiOperation({ summary: 'Editar un código (menos su texto y su tipo). Quien ya lo canjeó conserva sus condiciones' })
  update(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: CodeTermsDto, @CurrentStaff() a: StaffContext, @Req() req: Request) {
    return this.codes.update(id, dto, a.staffId, clientIp(req));
  }

  @Delete('discount-codes/:id')
  @SuperadminOnly()
  @ApiOperation({ summary: 'Eliminar un código que ninguna tienda canjeó' })
  remove(@Param('id', new ParseUUIDPipe()) id: string, @CurrentStaff() a: StaffContext, @Req() req: Request) {
    return this.codes.remove(id, a.staffId, clientIp(req));
  }

  @Patch('discount-codes/:id')
  @SuperadminOnly()
  @ApiOperation({ summary: 'Activar o desactivar un código (las tiendas que ya lo usaron conservan su descuento)' })
  setActive(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: SetCodeActiveDto, @CurrentStaff() a: StaffContext, @Req() req: Request) {
    return this.codes.setActive(id, dto.isActive, a.staffId, clientIp(req));
  }

  @Get('code-usage')
  @ApiOperation({ summary: 'Códigos usados por las tiendas: descuentos, invitaciones y tiempo gratis' })
  usage() {
    return this.codeUsage.list();
  }

  @Get('promotions')
  @ApiOperation({ summary: 'Promociones: descuentos con fecha en la versión vigente de uno o más planes' })
  promotions() {
    return this.planDiscounts.list();
  }

  @Post('promotions')
  @SuperadminOnly()
  @ApiOperation({ summary: 'Crear una promoción para uno o más planes de pago' })
  createPromotion(@Body() dto: CreatePromotionDto, @CurrentStaff() a: StaffContext, @Req() req: Request) {
    return this.planDiscounts.create(dto, a.staffId, clientIp(req));
  }

  @Put('promotions/:id')
  @SuperadminOnly()
  @ApiOperation({ summary: 'Editar una promoción (todos sus planes). Las solicitudes de pago ya creadas conservan su monto' })
  updatePromotion(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: CreatePlanDiscountDto, @CurrentStaff() a: StaffContext, @Req() req: Request) {
    return this.planDiscounts.update(id, dto, a.staffId, clientIp(req));
  }

  @Delete('promotions/:id')
  @SuperadminOnly()
  @ApiOperation({ summary: 'Eliminar una promoción que ningún pago usó' })
  removePromotion(@Param('id', new ParseUUIDPipe()) id: string, @CurrentStaff() a: StaffContext, @Req() req: Request) {
    return this.planDiscounts.remove(id, a.staffId, clientIp(req));
  }

  @Post('promotions/:id/cancel')
  @SuperadminOnly()
  @ApiOperation({ summary: 'Cancelar una promoción en todos sus planes (las solicitudes ya creadas mantienen su monto)' })
  cancelPlanDiscount(@Param('id', new ParseUUIDPipe()) id: string, @CurrentStaff() a: StaffContext, @Req() req: Request) {
    return this.planDiscounts.cancel(id, a.staffId, clientIp(req));
  }
}
