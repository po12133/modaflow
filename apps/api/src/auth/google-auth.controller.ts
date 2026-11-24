import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req, Res } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiBadRequestResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { Public } from './decorators.js';
import { GoogleCallbackDto, GoogleSignInDto, GoogleStartDto, GoogleStatusDto, GoogleUrlDto } from './dto.js';
import { GoogleAuthService } from './google-auth.service.js';
import { SessionService } from './session.service.js';

const GOOGLE_THROTTLE = { default: { limit: 10, ttl: 60_000 } };

@ApiTags('auth')
@Public()
@Controller('auth/google')
export class GoogleAuthController {
  constructor(
    private readonly google: GoogleAuthService,
    private readonly sessions: SessionService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Indica si el ingreso con Google está configurado' })
  @ApiOkResponse({ type: GoogleStatusDto })
  status(): GoogleStatusDto {
    return { enabled: this.google.enabled };
  }

  @Throttle(GOOGLE_THROTTLE)
  @Post('start')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'URL de Google para elegir la cuenta (state, nonce y PKCE los genera la web)' })
  @ApiOkResponse({ type: GoogleUrlDto })
  start(@Body() dto: GoogleStartDto): GoogleUrlDto {
    return { url: this.google.startUrl(dto) };
  }

  @Throttle(GOOGLE_THROTTLE)
  @Post('callback')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Canjear el código de Google e iniciar sesión; crea la cuenta si no existe' })
  @ApiOkResponse({ type: GoogleSignInDto })
  @ApiBadRequestResponse({ description: 'GOOGLE_AUTH_FAILED' })
  async callback(@Body() dto: GoogleCallbackDto, @Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<GoogleSignInDto> {
    const { user, session, created } = await this.google.signIn(dto.code, dto.codeVerifier, dto.nonce, { ipAddress: req.ip, userAgent: req.get('user-agent') });
    this.sessions.setCookie(res, session.token, session.expiresAt);
    return { ...user, created };
  }
}
