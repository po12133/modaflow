import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { AdminDemoService } from './admin-demo.service.js';

@Injectable()
export class DemoRestoreJob {
  private readonly logger = new Logger(DemoRestoreJob.name);

  constructor(private readonly demo: AdminDemoService) {}

  @Cron('0 3 * * *', { name: 'demo-restore', timeZone: 'America/La_Paz' })
  async nightly(): Promise<void> {
    if (process.env['SCHEDULER_ENABLED'] === 'false') return;
    try {
      if (!(await this.demo.liveTenantWithBase())) return;
      await this.demo.restore(null, null);
      this.logger.log('Demo shop restored to its base.');
    } catch (error) {
      this.logger.error(`Demo restore failed: ${String(error)}`);
    }
  }
}
