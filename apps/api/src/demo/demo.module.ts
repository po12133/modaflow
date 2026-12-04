import { Global, Module } from '@nestjs/common';
import { DemoAuthController } from './demo-auth.controller.js';
import { DemoRestrictionGuard } from './demo.guard.js';
import { DemoService } from './demo.service.js';

@Global()
@Module({
  controllers: [DemoAuthController],
  providers: [DemoService, DemoRestrictionGuard],
  exports: [DemoService, DemoRestrictionGuard],
})
export class DemoModule {}
