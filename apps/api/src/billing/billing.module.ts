import { Module } from '@nestjs/common';
import { NotificationsCoreModule } from '../notifications/notifications-core.module.js';
import { DiscountsController } from './discounts.controller.js';
import { DiscountsService } from './discounts.service.js';
import { PaymentInfoService } from './payment-info.service.js';
import { PaymentRequestsController } from './payment-requests.controller.js';
import { PaymentRequestsService } from './payment-requests.service.js';

@Module({
  imports: [NotificationsCoreModule],
  controllers: [PaymentRequestsController, DiscountsController],
  providers: [PaymentInfoService, PaymentRequestsService, DiscountsService],
})
export class BillingModule {}
