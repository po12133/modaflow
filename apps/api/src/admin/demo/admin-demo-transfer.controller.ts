import { Controller, HttpCode, HttpStatus, Post, Req, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import { ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { AppError } from '../../common/app-error.js';
import { clientIp } from '../../common/client-ip.js';
import { CurrentStaff, type StaffContext } from '../auth/staff-context.js';
import { AdminArea } from '../staff-roles.guard.js';
import { MAX_DEMO_PACKAGE_BYTES } from './demo-package.js';
import { DemoTransferService } from './demo-transfer.service.js';

const demoUpload = FileInterceptor('file', { limits: { fileSize: MAX_DEMO_PACKAGE_BYTES, files: 1, fields: 1 } });

@ApiTags('admin')
@AdminArea('SUPERADMIN')
@Throttle({ default: { limit: 10, ttl: 60_000 } })
@Controller('admin/demo')
export class AdminDemoTransferController {
  constructor(private readonly transfer: DemoTransferService) {}

  @Post('export')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Exportar la base de la tienda demo (cuenta, datos y fotos) en un archivo .mfdemo; enlace temporal de 5 min' })
  export(@CurrentStaff() a: StaffContext, @Req() req: Request) {
    return this.transfer.export(a.staffId, clientIp(req));
  }

  @Post('import')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(demoUpload)
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Importar un .mfdemo: crea la cuenta y la tienda si faltan, carga datos y fotos, guarda la base y publica la demo' })
  async import(@UploadedFile() file: Express.Multer.File | undefined, @CurrentStaff() a: StaffContext, @Req() req: Request) {
    if (!file) throw new AppError(HttpStatus.BAD_REQUEST, 'INVALID_DEMO_PACKAGE', 'Selecciona el archivo .mfdemo.');
    await this.transfer.import(file.buffer, a.staffId, clientIp(req));
    return { imported: true };
  }
}
