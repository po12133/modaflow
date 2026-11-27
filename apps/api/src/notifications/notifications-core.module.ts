import { Module } from '@nestjs/common';
import { MailModule } from '../mail/mail.module.js';
import { PushCoreModule } from '../push/push-core.module.js';
import { NotificationsService } from './notifications.service.js';

@Module({
  imports: [MailModule, PushCoreModule],
  providers: [NotificationsService],
  exports: [NotificationsService],
})
export class NotificationsCoreModule {}
