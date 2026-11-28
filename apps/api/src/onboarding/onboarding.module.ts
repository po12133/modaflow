import { Module } from '@nestjs/common';
import { BillingModule } from '../billing/billing.module.js';
import { CheckoutService } from './checkout.service.js';
import { OnboardingController } from './onboarding.controller.js';
import { OnboardingService } from './onboarding.service.js';

@Module({
  imports: [BillingModule],
  controllers: [OnboardingController],
  providers: [OnboardingService, CheckoutService],
})
export class OnboardingModule {}
