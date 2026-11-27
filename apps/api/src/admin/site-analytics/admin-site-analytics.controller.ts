import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminDashboardService } from '../admin-dashboard.service.js';
import { StatsQueryDto } from '../dto.js';
import { AdminArea } from '../staff-roles.guard.js';
import { AdminSiteAnalyticsService } from './admin-site-analytics.service.js';

@ApiTags('admin')
@AdminArea()
@Controller('admin/site-analytics')
export class AdminSiteAnalyticsController {
  constructor(
    private readonly analytics: AdminSiteAnalyticsService,
    private readonly dashboard: AdminDashboardService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Visitas a las páginas informativas de ModaFlow: totales, páginas, origen, dispositivo y llegadas al registro' })
  report(@Query() q: StatsQueryDto) {
    return this.analytics.report(this.dashboard.period(q));
  }
}
