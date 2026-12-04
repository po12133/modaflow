import { Body, Controller, Post } from '@nestjs/common';
import {
  ApiConflictResponse,
  ApiForbiddenResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiOperation,
  ApiProperty,
  ApiPropertyOptional,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentAuth } from '../auth/decorators.js';
import { SESSION_COOKIE } from '../auth/session.service.js';
import type { AuthContext } from '../common/request-context.js';
import { CheckoutDto } from './checkout.dto.js';
import { CheckoutService } from './checkout.service.js';
import { StoreDto, StoreFieldsDto } from '../stores/dto.js';
import { OnboardingService } from './onboarding.service.js';
import { BlockedInDemo } from '../demo/demo.guard.js';

export class OnboardingResultDto {
  @ApiProperty() tenantId!: string;
  @ApiProperty({ type: StoreDto }) store!: StoreDto;
  @ApiProperty({ description: 'false si este usuario ya usó la prueba gratuita' }) trialGranted!: boolean;
  @ApiPropertyOptional({ nullable: true, type: Date }) trialEndsAt!: Date | null;
}

export class CheckoutResultDto {
  @ApiProperty() tenantId!: string;
  @ApiPropertyOptional({ nullable: true, description: 'null si los pagos todavía no están habilitados' }) paymentId!: string | null;
}

@ApiTags('onboarding')
@ApiCookieAuth(SESSION_COOKIE)
@Controller('onboarding')
export class OnboardingController {
  constructor(
    private readonly onboarding: OnboardingService,
    private readonly checkout: CheckoutService,
  ) {}

  @Post()
  @ApiOperation({
    summary: 'Configuración inicial: crea empresa, tienda y propietario, y activa la prueba de 14 días (transaccional)',
  })
  @ApiCreatedResponse({ type: OnboardingResultDto })
  @ApiConflictResponse({ description: 'ALREADY_ONBOARDED' })
  @ApiForbiddenResponse({ description: 'PAYMENT_REQUIRED: compra directa sin pago aprobado ni prueba disponible' })
  createFirstStore(@CurrentAuth() auth: AuthContext, @Body() dto: StoreFieldsDto): Promise<OnboardingResultDto> {
    return this.onboarding.createFirstStore(auth, dto);
  }

  @BlockedInDemo()
  @Post('checkout')
  @ApiOperation({ summary: 'Compra directa: crea el negocio sin tienda con el plan elegido en pago pendiente y su solicitud de pago' })
  @ApiCreatedResponse({ type: CheckoutResultDto })
  @ApiConflictResponse({ description: 'ALREADY_ONBOARDED' })
  startCheckout(@CurrentAuth() auth: AuthContext, @Body() dto: CheckoutDto): Promise<CheckoutResultDto> {
    return this.checkout.start(auth, dto.planCode);
  }
}
