import { Module } from '@nestjs/common';
import { PushCoreModule } from './push-core.module.js';
import { PushController } from './push.controller.js';

@Module({
  imports: [PushCoreModule],
  controllers: [PushController],
})
export class PushModule {}
