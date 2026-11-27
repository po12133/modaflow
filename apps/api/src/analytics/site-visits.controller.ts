import { Body, Controller, Headers, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/decorators.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { SiteVisitDto } from './dto.js';
import { sitePageOf } from './site-pages.js';
import { deviceOf, isBot, trafficSource } from './visit-rules.js';

@ApiTags('public site')
@Public()
@Controller('site')
export class SiteVisitsController {
  constructor(private readonly prisma: PrismaService) {}

  @Post('visits')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Throttle({ default: { limit: 120, ttl: 60_000 } })
  @ApiOperation({ summary: 'Registrar una visita anónima a las páginas informativas de ModaFlow' })
  async visit(@Body() dto: SiteVisitDto, @Headers('user-agent') userAgent: string | undefined) {
    const path = sitePageOf(dto.path);
    if (!path || isBot(userAgent)) return;
    await this.prisma.siteVisit.create({
      data: { path, visitorId: dto.visitorId, source: trafficSource(dto.referrer, dto.utmSource, null), device: deviceOf(userAgent) },
    });
  }
}
