import { Module } from '@nestjs/common';
import { NotificationsCoreModule } from '../notifications/notifications-core.module.js';
import { DiscountsController } from './discounts.controller.js';
import { DiscountOptionsService } from './discount-options.service.js';
import { DiscountsService } from './discounts.service.js';
import { PaymentInfoService } from './payment-info.service.js';
import { PaymentRequestsController } from './payment-requests.controller.js';
import { PaymentRequestsService } from './payment-requests.service.js';
import { PlanScheduleController } from './plan-schedule.controller.js';
import { PlanScheduleService } from './plan-schedule.service.js';

@Module({
  imports: [NotificationsCoreModule],
  controllers: [PaymentRequestsController, PlanScheduleController, DiscountsController],
  providers: [PaymentInfoService, PaymentRequestsService, PlanScheduleService, DiscountsService, DiscountOptionsService],
  exports: [PaymentInfoService, PaymentRequestsService],
})
export class BillingModule {}
