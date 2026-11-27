import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req } from '@nestjs/common';
import { ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsString, Length } from 'class-validator';
import type { Request } from 'express';
import { clientIp } from '../../common/client-ip.js';
import { Trim } from '../../common/validation.js';
import { CurrentStaff, type StaffContext } from '../auth/staff-context.js';
import { AdminArea, SuperadminOnly } from '../staff-roles.guard.js';
import { AdminCommissionsService } from './admin-commissions.service.js';

class PayCommissionsDto {
  @ApiProperty({ example: '@ana.moda' }) @Trim() @IsString() @Length(2, 120) payee!: string;
}

@ApiTags('admin')
@AdminArea()
@Controller('admin/commissions')
export class AdminCommissionsController {
  constructor(private readonly commissions: AdminCommissionsService) {}

  @Get()
  @ApiOperation({ summary: 'Comisiones por códigos de descuento: pendientes agrupadas por persona y últimas pagadas' })
  list() {
    return this.commissions.list();
  }

  @Post('pay')
  @SuperadminOnly()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Pagar todas las comisiones pendientes de una persona (crea un solo gasto pagado)' })
  pay(@Body() dto: PayCommissionsDto, @CurrentStaff() a: StaffContext, @Req() req: Request) {
    return this.commissions.pay(dto.payee, a.staffId, clientIp(req));
  }
}
