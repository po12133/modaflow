import { Module } from '@nestjs/common';
import { NotificationsCoreModule } from '../notifications/notifications-core.module.js';
import { AdminAccountsController } from './admin-accounts.controller.js';
import { AdminBillingController } from './admin-billing.controller.js';
import { AdminPaymentQrController } from './admin-payment-qr.controller.js';
import { AdminSettingsQrController } from './admin-settings-qr.controller.js';
import { AdminCommissionsController } from './commissions/admin-commissions.controller.js';
import { AdminCommissionsService } from './commissions/admin-commissions.service.js';
import { AdminContactController } from './contact/admin-contact.controller.js';
import { AdminSiteAnalyticsController } from './site-analytics/admin-site-analytics.controller.js';
import { AdminSiteAnalyticsService } from './site-analytics/admin-site-analytics.service.js';
import { AdminContactService } from './contact/admin-contact.service.js';
import { AdminRemindersController } from './admin-reminders.controller.js';
import { QrRemindersService } from './billing/qr-reminders.service.js';
import { AdminBackupsController } from './backups/admin-backups.controller.js';
import { BackupRestoreService } from './backups/backup-restore.service.js';
import { BackupsService } from './backups/backups.service.js';
import { AdminDashboardService } from './admin-dashboard.service.js';
import { AdminOverviewController } from './admin-overview.controller.js';
import { AdminPlansService } from './admin-plans.service.js';
import { AdminPlanVersionsService } from './admin-plan-versions.service.js';
import { AdminStatsService } from './admin-stats.service.js';
import { PriceNoticesService } from './jobs/price-notices.service.js';
import { AdminSubscriptionsService } from './admin-subscriptions.service.js';
import { AdminTenantsService } from './admin-tenants.service.js';
import { AdminUsersService } from './admin-users.service.js';
import { AuditModule } from './audit/audit.module.js';
import { AdminBillingModule } from './billing/admin-billing.module.js';
import { SubscriptionExpiryService } from './jobs/subscription-expiry.service.js';
import { CodeRedemptionsService } from './jobs/code-redemptions.service.js';
import { StaffRolesGuard } from './staff-roles.guard.js';
import { AdminIntegrationsController } from './integrations/admin-integrations.controller.js';
import { AdminIntegrationsService } from './integrations/admin-integrations.service.js';
import { PasswordService } from '../auth/password.service.js';
import { AdminStaffController } from './staff/admin-staff.controller.js';
import { AdminStaffService } from './staff/admin-staff.service.js';

import { AdminConsumptionController } from './consumption/admin-consumption.controller.js';
import { AdminConsumptionService } from './consumption/admin-consumption.service.js';
import { AiCreditsService } from './consumption/ai-credits.service.js';
import { AdminCategoriesController } from './categories/admin-categories.controller.js';
import { AdminCategoriesService } from './categories/admin-categories.service.js';
import { AdminExpensesController } from './expenses/admin-expenses.controller.js';
import { AdminExpensesService } from './expenses/admin-expenses.service.js';
import { ExpenseReceiptsService } from './expenses/expense-receipts.service.js';
import { ExpenseRemindersService } from './expenses/expense-reminders.service.js';
import { ExpenseBillsService } from './expenses/expense-bills.service.js';
import { AdminEmailsController } from './emails/admin-emails.controller.js';
import { AdminEmailsService } from './emails/admin-emails.service.js';
import { MailModule } from '../mail/mail.module.js';
import { AdminDemoController } from './demo/admin-demo.controller.js';
import { AdminDemoService } from './demo/admin-demo.service.js';
import { AdminDemoTransferController } from './demo/admin-demo-transfer.controller.js';
import { DemoTransferService } from './demo/demo-transfer.service.js';
import { DemoRestoreJob } from './demo/demo-restore.job.js';
import { AdminDiscountCodesService } from './discounts/admin-discount-codes.service.js';
import { AdminDiscountsController } from './discounts/admin-discounts.controller.js';
import { AdminPlanDiscountsService } from './discounts/admin-plan-discounts.service.js';
import { AdminCodeUsageService } from './discounts/admin-code-usage.service.js';
@Module({
  imports: [AuditModule, AdminBillingModule, NotificationsCoreModule, MailModule],
  controllers: [
    AdminConsumptionController,
    AdminOverviewController,
    AdminAccountsController,
    AdminBillingController,
    AdminPaymentQrController,
    AdminSettingsQrController,
    AdminContactController,
    AdminCommissionsController,
    AdminSiteAnalyticsController,
    AdminBackupsController,
    AdminStaffController,
    AdminIntegrationsController,
    AdminCategoriesController,
    AdminExpensesController,
    AdminRemindersController,
    AdminEmailsController,
    AdminDiscountsController,
    AdminDemoController,
    AdminDemoTransferController,
  ],
  providers: [
    AdminDemoService,
    DemoTransferService,
    DemoRestoreJob,
    AdminDiscountCodesService,
    AdminPlanDiscountsService,
    AdminCodeUsageService,
    AdminContactService,
    AdminCommissionsService,
    AdminSiteAnalyticsService,
    AdminEmailsService,
    BackupsService,
    BackupRestoreService,
    AdminConsumptionService,
    AdminCategoriesService,
    AdminExpensesService,
    ExpenseReceiptsService,
    ExpenseRemindersService,
    ExpenseBillsService,
    QrRemindersService,
    AiCreditsService,
    StaffRolesGuard,
    SubscriptionExpiryService,
    CodeRedemptionsService,
    AdminDashboardService,
    AdminStatsService,
    AdminTenantsService,
    AdminUsersService,
    AdminPlansService,
    AdminPlanVersionsService,
    PriceNoticesService,
    AdminSubscriptionsService,
    AdminStaffService,
    AdminIntegrationsService,
    PasswordService,
  ],
})
export class AdminModule {}
