import { Body, Controller, Get, Post, Req } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { CurrentAuth, Public } from '../auth/decorators.js';
import { clientIp } from '../common/client-ip.js';
import type { AuthContext, TenantContext } from '../common/request-context.js';
import { CurrentTenant, TenantScoped } from '../tenancy/decorators.js';
import { ContactService } from './contact.service.js';
import { ContactMessageDto, SupportMessageDto } from './dto.js';

@ApiTags('contact')
@Controller('contact')
export class ContactController {
  constructor(private readonly contact: ContactService) {}

  @Public()
  @Get('info')
  @ApiOperation({ summary: 'Datos de contacto públicos de la plataforma' })
  info() {
    return this.contact.publicInfo();
  }

  @Public()
  @Post()
  @Throttle({ default: { limit: 5, ttl: 3_600_000 } })
  @ApiOperation({ summary: 'Enviar un mensaje desde el formulario de contacto del sitio web' })
  submit(@Body() dto: ContactMessageDto, @Req() req: Request) {
    return this.contact.submitPublic(dto, clientIp(req));
  }
}

@ApiTags('contact')
@TenantScoped()
@Controller('support/messages')
export class SupportController {
  constructor(private readonly contact: ContactService) {}

  @Get()
  @ApiOperation({ summary: 'Mensajes que la tienda envió a atención al cliente' })
  list(@CurrentTenant() t: TenantContext) {
    return this.contact.listForTenant(t.tenantId);
  }

  @Post()
  @Throttle({ default: { limit: 10, ttl: 3_600_000 } })
  @ApiOperation({ summary: 'Escribir a atención al cliente de ModaFlow' })
  submit(@CurrentTenant() t: TenantContext, @CurrentAuth() auth: AuthContext, @Body() dto: SupportMessageDto, @Req() req: Request) {
    return this.contact.submitSupport(t.tenantId, auth.userId, dto, clientIp(req));
  }
}
