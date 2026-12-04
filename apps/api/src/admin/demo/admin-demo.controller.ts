import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Post, Put, Req } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { clientIp } from '../../common/client-ip.js';
import { CurrentStaff, type StaffContext } from '../auth/staff-context.js';
import { AdminArea, SuperadminOnly } from '../staff-roles.guard.js';
import { AdminDemoService } from './admin-demo.service.js';
import { ConvertDemoDto, DemoModeDto } from './dto.js';

@ApiTags('admin')
@AdminArea()
@Throttle({ default: { limit: 20, ttl: 60_000 } })
@Controller('admin/demo')
export class AdminDemoController {
  constructor(private readonly demo: AdminDemoService) {}

  @Get()
  @ApiOperation({ summary: 'Tienda demo: estado, propietario y última base guardada' })
  status() {
    return this.demo.status();
  }

  @Post()
  @SuperadminOnly()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Convertir una tienda en la demo (plan Demo sin vencimiento, en preparación)' })
  convert(@Body() dto: ConvertDemoDto, @CurrentStaff() a: StaffContext, @Req() req: Request) {
    return this.demo.convert(dto.tenantId, a.staffId, clientIp(req));
  }

  @Post('base')
  @SuperadminOnly()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Guardar el estado actual de la tienda demo como base de restauración (datos y fotos)' })
  saveBase(@CurrentStaff() a: StaffContext, @Req() req: Request) {
    return this.demo.saveBase(a.staffId, clientIp(req));
  }

  @Post('restore')
  @SuperadminOnly()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Restaurar ahora la tienda demo a su base (borra lo que hicieron los visitantes)' })
  restore(@CurrentStaff() a: StaffContext, @Req() req: Request) {
    return this.demo.restore(a.staffId, clientIp(req));
  }

  @Put('mode')
  @SuperadminOnly()
  @ApiOperation({ summary: 'Publicar (LIVE) o despublicar (PREPARING) la demo' })
  setMode(@Body() dto: DemoModeDto, @CurrentStaff() a: StaffContext, @Req() req: Request) {
    return this.demo.setMode(dto.mode, a.staffId, clientIp(req));
  }

  @Delete()
  @SuperadminOnly()
  @ApiOperation({ summary: 'Quitar la marca de demo: la tienda vuelve a ser normal y su suscripción vence' })
  release(@CurrentStaff() a: StaffContext, @Req() req: Request) {
    return this.demo.release(a.staffId, clientIp(req));
  }
}
