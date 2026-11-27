import { Body, Controller, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post, Query, Req, UploadedFile, UseInterceptors } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { CurrentStaff, type StaffContext } from './auth/staff-context.js';
import { ApprovePaymentDto, ListPaymentsQueryDto, RejectPaymentDto } from './billing/dto/payment-review.dto.js';
import { QrExpiryDto, UpdatePlatformSettingsDto } from './billing/dto/settings.dto.js';
import { imageUpload } from '../images/image-upload.js';
import { PaymentReviewService } from './billing/payment-review.service.js';
import { PlatformSettingsService } from './billing/platform-settings.service.js';
import { AppError } from '../common/app-error.js';
import { clientIp } from '../common/client-ip.js';
import { AdminPlansService } from './admin-plans.service.js';
import { AdminSubscriptionsService } from './admin-subscriptions.service.js';
import { AdminPlanVersionsService } from './admin-plan-versions.service.js';
import { ChangePlanDto, ExtendTrialDto, HonorVersionDto, ManualPaymentDto, NewPlanVersionDto, ReasonDto, SubscriptionsQueryDto, UpdatePlanDto } from './dto.js';
import { AdminArea, SuperadminOnly } from './staff-roles.guard.js';

@ApiTags('admin')
@AdminArea()
@Throttle({ default: { limit: 120, ttl: 60_000 } })
@Controller('admin')
export class AdminBillingController {
  constructor(
    private readonly plans: AdminPlansService,
    private readonly versionsService: AdminPlanVersionsService,
    private readonly subscriptions: AdminSubscriptionsService,
    private readonly payments: PaymentReviewService,
    private readonly settings: PlatformSettingsService,
  ) {}

  @Get('plans')
  @ApiOperation({ summary: 'Planes con su versión vigente y cantidad de suscripciones' })
  listPlans() {
    return this.plans.list();
  }

  @Get('plans/:id/versions')
  planVersions(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.plans.versions(id);
  }

  @Patch('plans/:id')
  @SuperadminOnly()
  @ApiOperation({ summary: 'Actualizar el plan: edita la versión vigente sin crear otra (afecta a quienes están en ella)' })
  updatePlan(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: UpdatePlanDto, @CurrentStaff() a: StaffContext, @Req() req: Request) {
    return this.plans.update(id, dto, a.staffId, clientIp(req));
  }

  @Post('plans/:id/versions')
  @SuperadminOnly()
  @ApiOperation({ summary: 'Publicar una versión nueva del plan; las tiendas de la anterior conservan su precio para siempre o hasta una fecha avisada' })
  newPlanVersion(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: NewPlanVersionDto, @CurrentStaff() a: StaffContext, @Req() req: Request) {
    return this.versionsService.create(id, dto, a.staffId, clientIp(req));
  }

  @Patch('plans/:id/versions/:versionId/honor')
  @SuperadminOnly()
  @ApiOperation({ summary: 'Cambiar hasta cuándo las tiendas de una versión anterior conservan su precio (acortar exige el aviso mínimo)' })
  honorPlanVersion(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Param('versionId', new ParseUUIDPipe()) versionId: string,
    @Body() dto: HonorVersionDto,
    @CurrentStaff() a: StaffContext,
    @Req() req: Request,
  ) {
    return this.versionsService.setHonor(id, versionId, dto, a.staffId, clientIp(req));
  }

  @Get('subscriptions')
  listSubscriptions(@Query() q: SubscriptionsQueryDto) {
    return this.subscriptions.list(q);
  }

  @Get('subscriptions/:id')
  subscription(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.subscriptions.detail(id);
  }

  @Post('subscriptions/:id/renew')
  @SuperadminOnly()
  @ApiOperation({ summary: 'Registrar un pago manual del plan actual y renovar desde el vencimiento vigente' })
  renew(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: ManualPaymentDto, @CurrentStaff() a: StaffContext, @Req() req: Request) {
    return this.subscriptions.manualPayment(id, dto, a.staffId, clientIp(req));
  }

  @Post('subscriptions/:id/change-plan')
  @SuperadminOnly()
  @ApiOperation({ summary: 'Activar o cambiar de plan registrando el pago manual correspondiente' })
  changePlan(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: ChangePlanDto, @CurrentStaff() a: StaffContext, @Req() req: Request) {
    return this.subscriptions.manualPayment(id, dto, a.staffId, clientIp(req));
  }

  @Post('subscriptions/:id/extend-trial')
  @SuperadminOnly()
  @HttpCode(HttpStatus.OK)
  extendTrial(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: ExtendTrialDto, @CurrentStaff() a: StaffContext, @Req() req: Request) {
    return this.subscriptions.transition(id, 'EXTEND_TRIAL', a.staffId, dto.reason, clientIp(req), dto.days);
  }

  @Post('subscriptions/:id/:action')
  @SuperadminOnly()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'suspend | reactivate | cancel (con motivo)' })
  transition(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Param('action') action: string,
    @Body() dto: ReasonDto,
    @CurrentStaff() a: StaffContext,
    @Req() req: Request,
  ) {
    const map = { suspend: 'SUSPEND', reactivate: 'REACTIVATE', cancel: 'CANCEL' } as const;
    const key = map[action as keyof typeof map];
    if (!key) throw new AppError(HttpStatus.NOT_FOUND, 'INVALID_TRANSITION', 'Acción no válida.');
    return this.subscriptions.transition(id, key, a.staffId, dto.reason, clientIp(req));
  }

  @Get('payments')
  @ApiOperation({ summary: 'Solicitudes de pago (los pendientes con comprobante primero)' })
  listPayments(@Query() q: ListPaymentsQueryDto) {
    return this.payments.list(q);
  }

  @Get('payments/:id')
  payment(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.payments.get(id);
  }

  @Post('payments/:id/approve')
  @SuperadminOnly()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Aprobar (transaccional e idempotente: una solicitud solo puede aprobarse una vez)' })
  approve(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: ApprovePaymentDto, @CurrentStaff() a: StaffContext, @Req() req: Request) {
    if (!dto.amountVerified)
      throw new AppError(HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR', 'Confirma que verificaste el importe recibido.', {
        errors: { amountVerified: ['Confirma que verificaste el importe recibido.'] },
      });
    return this.payments.approve(id, a.staffId, dto.note ?? null, clientIp(req));
  }

  @Post('payments/:id/reject')
  @SuperadminOnly()
  @HttpCode(HttpStatus.OK)
  reject(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: RejectPaymentDto, @CurrentStaff() a: StaffContext, @Req() req: Request) {
    return this.payments.reject(id, a.staffId, dto.reason, clientIp(req));
  }

  @Get('settings')
  getSettings() {
    return this.settings.view();
  }

  @Patch('settings')
  @SuperadminOnly()
  @ApiOperation({ summary: 'Configuración general, suscripciones, pagos y notificaciones (sin secretos de infraestructura)' })
  updateSettings(@Body() dto: UpdatePlatformSettingsDto, @CurrentStaff() a: StaffContext, @Req() req: Request) {
    return this.settings.update(dto, a.staffId, clientIp(req));
  }

  @Post('settings/payment-qr')
  @SuperadminOnly()
  @UseInterceptors(imageUpload)
  @ApiConsumes('multipart/form-data')
  uploadQr(@UploadedFile() file: Express.Multer.File | undefined, @CurrentStaff() a: StaffContext, @Req() req: Request) {
    if (!file) throw new AppError(HttpStatus.BAD_REQUEST, 'INVALID_IMAGE', 'Selecciona la imagen del QR bancario.');
    return this.settings.uploadQr(file.buffer, a.staffId, clientIp(req));
  }

  @Patch('settings/payment-qr/expiry')
  @SuperadminOnly()
  @ApiOperation({ summary: 'Fecha de vencimiento del QR general. Vencido, deja de mostrarse a los suscriptores' })
  setQrExpiry(@Body() dto: QrExpiryDto, @CurrentStaff() a: StaffContext, @Req() req: Request) {
    return this.settings.setQrExpiry(dto.expiresOn ?? null, a.staffId, clientIp(req));
  }
}
