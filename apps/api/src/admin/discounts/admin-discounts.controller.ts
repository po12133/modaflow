import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Req } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { clientIp } from '../../common/client-ip.js';
import { CurrentStaff, type StaffContext } from '../auth/staff-context.js';
import { AdminArea, SuperadminOnly } from '../staff-roles.guard.js';
import { AdminDiscountCodesService } from './admin-discount-codes.service.js';
import { AdminPlanDiscountsService } from './admin-plan-discounts.service.js';
import { CreateDiscountCodeDto, CreatePlanDiscountDto, SetCodeActiveDto } from './dto.js';

@ApiTags('admin')
@AdminArea()
@Throttle({ default: { limit: 60, ttl: 60_000 } })
@Controller('admin')
export class AdminDiscountsController {
  constructor(
    private readonly codes: AdminDiscountCodesService,
    private readonly planDiscounts: AdminPlanDiscountsService,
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

  @Patch('discount-codes/:id')
  @SuperadminOnly()
  @ApiOperation({ summary: 'Activar o desactivar un código (las tiendas que ya lo usaron conservan su descuento)' })
  setActive(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: SetCodeActiveDto, @CurrentStaff() a: StaffContext, @Req() req: Request) {
    return this.codes.setActive(id, dto.isActive, a.staffId, clientIp(req));
  }

  @Get('referrals')
  @ApiOperation({ summary: 'Tiendas invitadas con el código de otra tienda y su recompensa' })
  referrals() {
    return this.codes.referrals();
  }

  @Post('plans/:id/versions/:versionId/discounts')
  @SuperadminOnly()
  @ApiOperation({ summary: 'Programar un descuento temporal en la versión vigente de un plan' })
  createPlanDiscount(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Param('versionId', new ParseUUIDPipe()) versionId: string,
    @Body() dto: CreatePlanDiscountDto,
    @CurrentStaff() a: StaffContext,
    @Req() req: Request,
  ) {
    return this.planDiscounts.create(id, versionId, dto, a.staffId, clientIp(req));
  }

  @Post('plan-discounts/:id/cancel')
  @SuperadminOnly()
  @ApiOperation({ summary: 'Cancelar un descuento programado (las solicitudes ya creadas mantienen su monto)' })
  cancelPlanDiscount(@Param('id', new ParseUUIDPipe()) id: string, @CurrentStaff() a: StaffContext, @Req() req: Request) {
    return this.planDiscounts.cancel(id, a.staffId, clientIp(req));
  }
}
