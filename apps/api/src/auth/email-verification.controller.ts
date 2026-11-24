import { Body, Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiBadRequestResponse, ApiCookieAuth, ApiNoContentResponse, ApiOkResponse, ApiOperation, ApiTags, ApiTooManyRequestsResponse } from '@nestjs/swagger';
import type { AuthContext } from '../common/request-context.js';
import { AllowUnverified, CurrentAuth } from './decorators.js';
import { VerificationStatusDto, VerifyEmailDto } from './dto.js';
import { EmailVerificationService } from './email-verification.service.js';
import { SESSION_COOKIE } from './session.service.js';

const CODE_THROTTLE = { default: { limit: 10, ttl: 15 * 60_000 } };

@ApiTags('auth')
@ApiCookieAuth(SESSION_COOKIE)
@AllowUnverified()
@Controller('auth/email')
export class EmailVerificationController {
  constructor(private readonly verification: EmailVerificationService) {}

  @Get('verification')
  @ApiOperation({ summary: 'Estado de la verificación del correo' })
  @ApiOkResponse({ type: VerificationStatusDto })
  status(@CurrentAuth() auth: AuthContext): Promise<VerificationStatusDto> {
    return this.verification.status(auth.userId);
  }

  @Throttle(CODE_THROTTLE)
  @Post('verify')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Confirmar el correo con el código de 6 dígitos' })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ description: 'INVALID_VERIFICATION_CODE' })
  verify(@CurrentAuth() auth: AuthContext, @Body() dto: VerifyEmailDto): Promise<void> {
    return this.verification.verify(auth.userId, dto.code);
  }

  @Throttle(CODE_THROTTLE)
  @Post('resend')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Enviar un código nuevo al correo' })
  @ApiNoContentResponse()
  @ApiTooManyRequestsResponse({ description: 'VERIFICATION_COOLDOWN' })
  resend(@CurrentAuth() auth: AuthContext): Promise<void> {
    return this.verification.send(auth.userId);
  }
}
