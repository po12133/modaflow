import { Module } from '@nestjs/common';
import { NotificationsCoreModule } from '../notifications/notifications-core.module.js';
import { ContactController, SupportController } from './contact.controller.js';
import { ContactService } from './contact.service.js';

@Module({
  imports: [NotificationsCoreModule],
  controllers: [ContactController, SupportController],
  providers: [ContactService],
})
export class ContactModule {}
