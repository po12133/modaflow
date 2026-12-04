import { Controller, Get, HttpCode, HttpStatus, Post, Req, Res } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { Public } from '../auth/decorators.js';
import { SessionService } from '../auth/session.service.js';
import { AppError } from '../common/app-error.js';
import { DemoService } from './demo.service.js';

class DemoAvailabilityDto {
  @ApiProperty({ description: 'true cuando hay una tienda demo publicada para visitantes' }) available!: boolean;
  @ApiProperty({ nullable: true, type: String, description: 'Dirección pública del catálogo de la tienda demo' }) catalogSlug!: string | null;
}

@ApiTags('auth')
@Controller('auth/demo')
export class DemoAuthController {
  constructor(
    private readonly demo: DemoService,
    private readonly sessions: SessionService,
  ) {}

  @Public()
  @Get()
  @ApiOperation({ summary: '¿Hay una cuenta demo disponible para probar ModaFlow?' })
  @ApiOkResponse({ type: DemoAvailabilityDto })
  async availability(): Promise<DemoAvailabilityDto> {
    const [owner, catalogSlug] = await Promise.all([this.demo.liveOwner(), this.demo.liveCatalogSlug()]);
    return owner ? { available: true, catalogSlug } : { available: false, catalogSlug: null };
  }

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Entrar a la cuenta demo compartida sin contraseña (cookie HttpOnly)' })
  @ApiOkResponse({ type: DemoAvailabilityDto })
  @ApiNotFoundResponse({ description: 'DEMO_NOT_AVAILABLE' })
  async enter(@Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<DemoAvailabilityDto> {
    const owner = await this.demo.liveOwner();
    if (!owner) throw new AppError(HttpStatus.NOT_FOUND, 'DEMO_NOT_AVAILABLE', 'La demo no está disponible en este momento.');
    const session = await this.sessions.create(owner.userId, { ipAddress: req.ip, userAgent: req.get('user-agent') }, owner.tenantId);
    this.sessions.setCookie(res, session.token, session.expiresAt);
    return { available: true, catalogSlug: await this.demo.liveCatalogSlug() };
  }
}
