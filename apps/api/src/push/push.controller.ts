import { Body, Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentAuth } from '../auth/decorators.js';
import type { AuthContext } from '../common/request-context.js';
import { PushDeviceDto } from './dto.js';
import { PushService } from './push.service.js';

@ApiTags('push')
@Controller('push')
export class PushController {
  constructor(private readonly push: PushService) {}

  @Get('config')
  @ApiOperation({ summary: 'Configuración pública de Firebase para el navegador; null si las notificaciones push no están configuradas' })
  async config() {
    return { config: await this.push.clientConfig() };
  }

  @Post('devices')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Registrar este navegador para recibir notificaciones push' })
  async register(@CurrentAuth() auth: AuthContext, @Body() dto: PushDeviceDto) {
    await this.push.register(auth.userId, dto.token, dto.userAgent ?? null);
  }

  @Post('devices/remove')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Dejar de recibir notificaciones push en este navegador' })
  async remove(@CurrentAuth() auth: AuthContext, @Body() dto: PushDeviceDto) {
    await this.push.unregister(auth.userId, dto.token);
  }
}
