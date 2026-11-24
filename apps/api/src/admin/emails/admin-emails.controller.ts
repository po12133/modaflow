import { Body, Controller, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post, Query, Req } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { clientIp } from '../../common/client-ip.js';
import { CurrentStaff, type StaffContext } from '../auth/staff-context.js';
import { AdminArea, SuperadminOnly } from '../staff-roles.guard.js';
import { AdminEmailsService } from './admin-emails.service.js';
import { EmailKindParamDto, EmailLogsQueryDto, ToggleEmailKindDto } from './dto.js';

@ApiTags('admin')
@AdminArea()
@Controller('admin/emails')
export class AdminEmailsController {
  constructor(private readonly emails: AdminEmailsService) {}

  @Get('kinds')
  @ApiOperation({ summary: 'Tipos de correo, si están activos y envíos de los últimos 30 días' })
  kinds() {
    return this.emails.kinds();
  }

  @Patch('kinds/:kind')
  @SuperadminOnly()
  @ApiOperation({ summary: 'Activar o desactivar un tipo de correo (verificación y recuperación no se pueden apagar)' })
  toggle(@Param() p: EmailKindParamDto, @Body() dto: ToggleEmailKindDto, @CurrentStaff() a: StaffContext, @Req() req: Request) {
    return this.emails.toggle(p.kind, dto.enabled, a.staffId, clientIp(req));
  }

  @Get()
  @ApiOperation({ summary: 'Historial de correos enviados' })
  list(@Query() q: EmailLogsQueryDto) {
    return this.emails.list(q);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalle de un correo (sin el contenido cuando lleva códigos o enlaces)' })
  detail(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.emails.detail(id);
  }

  @Post(':id/resend')
  @SuperadminOnly()
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reenviar el mismo correo a los mismos destinatarios' })
  resend(@Param('id', new ParseUUIDPipe()) id: string, @CurrentStaff() a: StaffContext, @Req() req: Request) {
    return this.emails.resend(id, a.staffId, clientIp(req));
  }
}
