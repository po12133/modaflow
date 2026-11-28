import { HttpStatus, Injectable, Logger } from '@nestjs/common';
import { SessionService } from '../auth/session.service.js';
import { PaymentInfoService } from '../billing/payment-info.service.js';
import { PaymentRequestsService } from '../billing/payment-requests.service.js';
import { latestVersion } from '../billing/plan-versions.js';
import { AppError } from '../common/app-error.js';
import type { AuthContext } from '../common/request-context.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class CheckoutService {
  private readonly logger = new Logger(CheckoutService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly sessions: SessionService,
    private readonly info: PaymentInfoService,
    private readonly payments: PaymentRequestsService,
  ) {}

  /** Direct purchase from the site: the business waits without a store until the first payment is approved. */
  async start(auth: AuthContext, planCode: string): Promise<{ tenantId: string; paymentId: string | null }> {
    const tenantId = await this.prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM users WHERE id = ${auth.userId}::uuid FOR UPDATE`;
      if ((await tx.tenantMembership.count({ where: { userId: auth.userId } })) > 0) {
        throw new AppError(HttpStatus.CONFLICT, 'ALREADY_ONBOARDED', 'Tu cuenta ya tiene un negocio.');
      }
      const plan = await tx.plan.findUnique({ where: { code: planCode } });
      if (!plan || !plan.isActive || plan.isTrial || plan.priceCents <= 0) {
        throw new AppError(HttpStatus.BAD_REQUEST, 'PLAN_NOT_PAYABLE', 'Ese plan no se puede contratar.');
      }
      const user = await tx.user.findUniqueOrThrow({ where: { id: auth.userId }, select: { name: true } });
      const tenant = await tx.tenant.create({ data: { name: user.name.slice(0, 120) } });
      await tx.tenantMembership.create({ data: { tenantId: tenant.id, userId: auth.userId, role: 'OWNER' } });
      const version = await latestVersion(tx, plan.id);
      const now = new Date();
      await tx.subscription.create({
        data: { tenantId: tenant.id, planId: plan.id, planVersionId: version.id, status: 'PENDING_PAYMENT', startedAt: now, currentPeriodEnd: now },
      });
      return tenant.id;
    });
    await this.sessions.setActiveTenant(auth.sessionId, tenantId);
    this.logger.log(`Tenant ${tenantId} created by direct purchase of plan ${planCode}`);
    const [method] = (await this.info.paymentInfo()).methods;
    if (!method) return { tenantId, paymentId: null };
    const payment = await this.payments.create(tenantId, auth.userId, { planCode, method });
    return { tenantId, paymentId: payment.id };
  }
}
