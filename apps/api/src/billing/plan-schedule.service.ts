import { HttpStatus, Injectable } from '@nestjs/common';
import { AppError } from '../common/app-error.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { effectiveStatus } from '../subscriptions/entitlement-rules.js';
import { monthlyRecurringCents } from './billing-rules.js';
import { currentTerms } from './plan-change-charge.js';
import { changeDirection } from './plan-change-rules.js';
import { latestVersion } from './plan-versions.js';

@Injectable()
export class PlanScheduleService {
  constructor(private readonly prisma: PrismaService) {}

  async schedule(tenantId: string, planCode: string, now = new Date()) {
    const [plan, sub, pending] = await Promise.all([
      this.prisma.plan.findUnique({ where: { code: planCode } }),
      this.prisma.subscription.findUnique({ where: { tenantId }, include: { plan: true, planVersion: true } }),
      this.prisma.planChangeRequest.count({ where: { tenantId, status: 'PENDING' } }),
    ]);
    if (!plan || !plan.isActive || plan.isTrial || plan.priceCents <= 0) {
      throw new AppError(HttpStatus.BAD_REQUEST, 'PLAN_NOT_PAYABLE', 'Ese plan no se puede contratar.');
    }
    if (!sub) throw new AppError(HttpStatus.NOT_FOUND, 'SUBSCRIPTION_NOT_FOUND', 'La tienda no tiene una suscripción.');
    const paidAndCurrent = effectiveStatus(sub, now) === 'ACTIVE' && !sub.plan.isTrial;
    if (!paidAndCurrent) {
      throw new AppError(HttpStatus.CONFLICT, 'PLAN_CHANGE_NOT_ALLOWED', 'Solo puedes programar un cambio mientras tienes un plan pagado vigente.');
    }
    if (pending > 0) {
      throw new AppError(HttpStatus.CONFLICT, 'PENDING_REQUEST_EXISTS', 'Tienes un pago pendiente. Complétalo o cancélalo antes de cambiar de plan.');
    }
    if (sub.scheduledPlanVersionId) throw this.prepaid();
    const target = await latestVersion(this.prisma, plan.id);
    const direction = changeDirection(
      { paidAndCurrent, currentPlanId: sub.planId, currentMonthlyCents: monthlyRecurringCents(currentTerms(sub)) },
      plan.id,
      monthlyRecurringCents(target),
    );
    if (direction !== 'DOWNGRADE') {
      throw new AppError(HttpStatus.BAD_REQUEST, 'NOT_A_DOWNGRADE', 'Ese plan no es menor que el tuyo. Para subir de plan, págalo directamente.');
    }
    const updated = await this.prisma.subscription.updateMany({
      where: { id: sub.id, scheduledPlanVersionId: null },
      data: { scheduledPlanId: plan.id, scheduledFrom: sub.currentPeriodEnd },
    });
    if (updated.count === 0) throw this.prepaid();
    return { planCode: plan.code, planName: plan.name, from: sub.currentPeriodEnd };
  }

  async cancel(tenantId: string) {
    const sub = await this.prisma.subscription.findUnique({ where: { tenantId }, select: { id: true, scheduledPlanVersionId: true } });
    if (!sub) throw new AppError(HttpStatus.NOT_FOUND, 'SUBSCRIPTION_NOT_FOUND', 'La tienda no tiene una suscripción.');
    if (sub.scheduledPlanVersionId) throw this.prepaid();
    await this.prisma.subscription.updateMany({ where: { id: sub.id, scheduledPlanVersionId: null }, data: { scheduledPlanId: null, scheduledFrom: null } });
  }

  private prepaid() {
    return new AppError(HttpStatus.CONFLICT, 'PLAN_CHANGE_PREPAID', 'Ya pagaste el cambio de plan programado; no se puede cancelar.');
  }
}
