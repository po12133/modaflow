import { Body, Controller, Delete, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { TenantContext } from '../common/request-context.js';
import { CurrentTenant, TenantRoles, TenantScoped } from '../tenancy/decorators.js';
import { SchedulePlanChangeDto } from './dto/payments.dto.js';
import { PlanScheduleService } from './plan-schedule.service.js';
import { BlockedInDemo } from '../demo/demo.guard.js';

@ApiTags('subscription payments')
@TenantScoped()
@Controller('subscription/scheduled-change')
export class PlanScheduleController {
  constructor(private readonly schedule: PlanScheduleService) {}

  @BlockedInDemo()
  @Post()
  @TenantRoles('OWNER')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Programar el paso a un plan más barato cuando venza el plan actual (sin devoluciones)' })
  create(@CurrentTenant() t: TenantContext, @Body() dto: SchedulePlanChangeDto) {
    return this.schedule.schedule(t.tenantId, dto.planCode);
  }

  @BlockedInDemo()
  @Delete()
  @TenantRoles('OWNER')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Cancelar el cambio de plan programado (si todavía no se pagó)' })
  async cancel(@CurrentTenant() t: TenantContext) {
    await this.schedule.cancel(t.tenantId);
  }
}
