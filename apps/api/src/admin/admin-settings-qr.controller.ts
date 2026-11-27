import { Body, Controller, Delete, HttpStatus, Param, Patch, Post, Req, UploadedFile, UseInterceptors } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiConsumes, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { QR_SLOTS, type QrSlot } from '../billing/payment-qr-slots.js';
import { AppError } from '../common/app-error.js';
import { clientIp } from '../common/client-ip.js';
import { imageUpload } from '../images/image-upload.js';
import { CurrentStaff, type StaffContext } from './auth/staff-context.js';
import { QrExpiryDto } from './billing/dto/settings.dto.js';
import { PlatformSettingsService } from './billing/platform-settings.service.js';
import { AdminArea, SuperadminOnly } from './staff-roles.guard.js';

function slotOf(value: string): QrSlot {
  if ((QR_SLOTS as readonly string[]).includes(value)) return value as QrSlot;
  throw new AppError(HttpStatus.NOT_FOUND, 'QR_SLOT_NOT_FOUND', 'Ese QR no existe.');
}

const SLOT_PARAM = {
  name: 'slot',
  enum: QR_SLOTS,
  description: 'general: casos sin QR propio · discounts: pagos con descuento · plan-change: subidas y bajadas de plan',
};

@ApiTags('admin')
@AdminArea()
@SuperadminOnly()
@Throttle({ default: { limit: 60, ttl: 60_000 } })
@Controller('admin/settings/payment-qr')
export class AdminSettingsQrController {
  constructor(private readonly settings: PlatformSettingsService) {}

  @Post(':slot')
  @UseInterceptors(imageUpload)
  @ApiConsumes('multipart/form-data')
  @ApiParam(SLOT_PARAM)
  @ApiOperation({ summary: 'Subir o reemplazar un QR bancario de monto libre' })
  upload(@Param('slot') slot: string, @UploadedFile() file: Express.Multer.File | undefined, @CurrentStaff() a: StaffContext, @Req() req: Request) {
    const target = slotOf(slot);
    if (!file) throw new AppError(HttpStatus.BAD_REQUEST, 'INVALID_IMAGE', 'Selecciona la imagen del QR bancario.');
    return this.settings.uploadQr(target, file.buffer, a.staffId, clientIp(req));
  }

  @Patch(':slot/expiry')
  @ApiParam(SLOT_PARAM)
  @ApiOperation({ summary: 'Fecha de vencimiento del QR. Vencido, deja de mostrarse y se usa el QR general' })
  setExpiry(@Param('slot') slot: string, @Body() dto: QrExpiryDto, @CurrentStaff() a: StaffContext, @Req() req: Request) {
    return this.settings.setQrExpiry(slotOf(slot), dto.expiresOn ?? null, a.staffId, clientIp(req));
  }

  @Delete(':slot')
  @ApiParam(SLOT_PARAM)
  @ApiOperation({ summary: 'Quitar el QR (se usa el QR general en su lugar)' })
  remove(@Param('slot') slot: string, @CurrentStaff() a: StaffContext, @Req() req: Request) {
    return this.settings.removeQr(slotOf(slot), a.staffId, clientIp(req));
  }
}
