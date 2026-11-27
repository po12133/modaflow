import { Body, Controller, Delete, Get, HttpStatus, Param, ParseUUIDPipe, Patch, Post, Req, UploadedFile, UseInterceptors } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { AppError } from '../common/app-error.js';
import { clientIp } from '../common/client-ip.js';
import { imageUpload } from '../images/image-upload.js';
import { CurrentStaff, type StaffContext } from './auth/staff-context.js';
import { QrExpiryDto } from './billing/dto/settings.dto.js';
import { PlanPaymentQrService } from './billing/plan-payment-qr.service.js';
import { AdminArea, SuperadminOnly } from './staff-roles.guard.js';

@ApiTags('admin')
@AdminArea()
@Throttle({ default: { limit: 60, ttl: 60_000 } })
@Controller('admin/settings/plan-qrs')
export class AdminPaymentQrController {
  constructor(private readonly qrs: PlanPaymentQrService) {}

  @Get()
  @ApiOperation({ summary: 'QR bancario de cada versión de los planes de pago (si falta, se usa el QR general)' })
  list() {
    return this.qrs.list();
  }

  @Post(':versionId')
  @SuperadminOnly()
  @UseInterceptors(imageUpload)
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Subir o reemplazar el QR bancario de una versión de plan' })
  upload(
    @Param('versionId', ParseUUIDPipe) versionId: string,
    @UploadedFile() file: Express.Multer.File | undefined,
    @CurrentStaff() a: StaffContext,
    @Req() req: Request,
  ) {
    if (!file) throw new AppError(HttpStatus.BAD_REQUEST, 'INVALID_IMAGE', 'Selecciona la imagen del QR bancario.');
    return this.qrs.upload(versionId, file.buffer, a.staffId, clientIp(req));
  }

  @Patch(':versionId/expiry')
  @SuperadminOnly()
  @ApiOperation({ summary: 'Fecha de vencimiento del QR de una versión. Vencido, deja de mostrarse y se usa el QR general' })
  setExpiry(@Param('versionId', ParseUUIDPipe) versionId: string, @Body() dto: QrExpiryDto, @CurrentStaff() a: StaffContext, @Req() req: Request) {
    return this.qrs.setExpiry(versionId, dto.expiresOn ?? null, a.staffId, clientIp(req));
  }

  @Delete(':versionId')
  @SuperadminOnly()
  @ApiOperation({ summary: 'Quitar el QR de una versión (vuelve a usarse el QR general)' })
  remove(@Param('versionId', ParseUUIDPipe) versionId: string, @CurrentStaff() a: StaffContext, @Req() req: Request) {
    return this.qrs.remove(versionId, a.staffId, clientIp(req));
  }
}
