import { Module } from '@nestjs/common';
import { SiteVisitsController } from './site-visits.controller.js';

@Module({ controllers: [SiteVisitsController] })
export class AnalyticsModule {}
