import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post, Query, Req, UploadedFile, UseInterceptors } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { AppError } from '../../common/app-error.js';
import { clientIp } from '../../common/client-ip.js';
import { AdminDashboardService } from '../admin-dashboard.service.js';
import { CurrentStaff, type StaffContext } from '../auth/staff-context.js';
import { AdminArea } from '../staff-roles.guard.js';
import { AdminExpensesService } from './admin-expenses.service.js';
import { CreateExpenseDto, ExpensesQueryDto, UpdateExpenseDto } from './dto.js';
import { ExpenseReceiptsService } from './expense-receipts.service.js';
import { ExpenseRemindersService } from './expense-reminders.service.js';
import { receiptUpload } from './receipt-upload.js';

@ApiTags('admin expenses')
@AdminArea('SUPERADMIN')
@Throttle({ default: { limit: 120, ttl: 60_000 } })
@Controller('admin/expenses')
export class AdminExpensesController {
  constructor(
    private readonly expenses: AdminExpensesService,
    private readonly receipts: ExpenseReceiptsService,
    private readonly reminders: ExpenseRemindersService,
    private readonly dashboard: AdminDashboardService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Gastos de la plataforma del periodo con ingresos (pagos aprobados), ganancia y desglose por categoría' })
  async list(@Query() q: ExpensesQueryDto) {
    const p = this.dashboard.period(q);
    return { period: { key: p.key, label: p.label, from: p.from, to: p.to }, ...(await this.expenses.list(p, q.category)) };
  }

  @Get('reminders')
  @ApiOperation({ summary: 'Pagos prepago o recurrentes vencidos o que vencen en los próximos días y aún no se renovaron' })
  dueReminders() {
    return this.reminders.due();
  }

  @Post(':id/reminder/close')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cerrar el recordatorio sin registrar renovación (por ejemplo, el servicio se canceló)' })
  closeReminder(@Param('id', new ParseUUIDPipe()) id: string, @CurrentStaff() me: StaffContext, @Req() req: Request) {
    return this.reminders.close(id, me.staffId, clientIp(req));
  }

  @Post()
  @ApiOperation({ summary: 'Registrar un gasto (servidor, IA, dominio...). En USD se guarda también el monto en Bs con el tipo de cambio pagado' })
  create(@Body() dto: CreateExpenseDto, @CurrentStaff() me: StaffContext, @Req() req: Request) {
    return this.expenses.create(dto, me.staffId, clientIp(req));
  }

  @Patch(':id')
  update(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: UpdateExpenseDto, @CurrentStaff() me: StaffContext, @Req() req: Request) {
    return this.expenses.update(id, dto, me.staffId, clientIp(req));
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', new ParseUUIDPipe()) id: string, @CurrentStaff() me: StaffContext, @Req() req: Request) {
    await this.receipts.discard(await this.expenses.remove(id, me.staffId, clientIp(req)));
  }

  @Post(':id/receipt')
  @UseInterceptors(receiptUpload)
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Subir o reemplazar el comprobante (PDF, JPG, PNG o WebP, hasta 10 MB)' })
  upload(@Param('id', new ParseUUIDPipe()) id: string, @UploadedFile() file: Express.Multer.File | undefined, @CurrentStaff() me: StaffContext, @Req() req: Request) {
    if (!file) throw new AppError(HttpStatus.BAD_REQUEST, 'INVALID_RECEIPT', 'Selecciona el archivo del comprobante.');
    return this.receipts.upload(id, file.buffer, me.staffId, clientIp(req));
  }

  @Get(':id/receipt')
  @ApiOperation({ summary: 'Enlace temporal firmado para ver el comprobante' })
  receipt(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.receipts.url(id);
  }
}
