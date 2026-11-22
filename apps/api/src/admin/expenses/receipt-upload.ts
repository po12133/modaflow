import { HttpStatus } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AppError } from '../../common/app-error.js';
import { RECEIPT_TYPES } from './receipt-file.js';

export const MAX_RECEIPT_BYTES = 10 * 1024 * 1024;

export const receiptUpload = FileInterceptor('file', {
  limits: { fileSize: MAX_RECEIPT_BYTES, files: 1, fields: 2 },
  fileFilter: (_req, file, cb) =>
    (RECEIPT_TYPES as readonly string[]).includes(file.mimetype)
      ? cb(null, true)
      : cb(new AppError(HttpStatus.UNSUPPORTED_MEDIA_TYPE, 'INVALID_RECEIPT', 'Sube un PDF o una imagen JPG, PNG o WebP.'), false),
});
