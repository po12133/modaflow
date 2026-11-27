import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentStaff, type StaffContext } from './auth/staff-context.js';
import { QrRemindersService } from './billing/qr-reminders.service.js';
import { AiCreditsService } from './consumption/ai-credits.service.js';
import { ExpenseRemindersService, REMINDER_WINDOW_DAYS } from './expenses/expense-reminders.service.js';
import { AdminArea } from './staff-roles.guard.js';

@ApiTags('admin')
@AdminArea()
@Controller('admin/reminders')
export class AdminRemindersController {
  constructor(
    private readonly expenses: ExpenseRemindersService,
    private readonly qrs: QrRemindersService,
    private readonly credits: AiCreditsService,
  ) {}

  @Get()
  @ApiOperation({
    summary:
      'Pendientes del panel: QR de pago por vencer o sin fecha, crédito de IA bajo o vencido y, para superadmin, prepagos por renovar y facturas por pagar',
  })
  async list(@CurrentStaff() me: StaffContext) {
    const [qrs, expenses, credits] = await Promise.all([
      this.qrs.due(REMINDER_WINDOW_DAYS),
      me.role === 'SUPERADMIN' ? this.expenses.due() : null,
      this.credits.status(),
    ]);
    const aiCredits = [credits.anthropic, credits.teamsoclo].filter((c) => c && (c.low || (c.expired && credits.currentProvider === c.provider)));
    return { windowDays: REMINDER_WINDOW_DAYS, qrs, expenses, aiCredits };
  }
}
