import { HttpStatus, Injectable, Logger } from '@nestjs/common';
import { SessionService } from '../auth/session.service.js';
import { replaceOpenRequest } from '../billing/open-request.js';
import { AppError } from '../common/app-error.js';
import type { AuthContext } from '../common/request-context.js';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { StoreFieldsDto } from '../stores/dto.js';
import { effectiveStatus, isOperational } from '../subscriptions/entitlement-rules.js';
import { createStore } from './store-create.js';
import { createTrialSubscription, switchPendingToTrial, trialAvailable } from './trial-start.js';

type Tx = Prisma.TransactionClient;
type SetupResult = { tenantId: string; trialGranted: boolean; trialEndsAt: Date | null };

const alreadyOnboarded = () => new AppError(HttpStatus.CONFLICT, 'ALREADY_ONBOARDED', 'Tu tienda ya está creada.');

@Injectable()
export class OnboardingService {
  private readonly logger = new Logger(OnboardingService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly sessions: SessionService,
  ) {}

  /**
   * Creates the first store. A new account gets tenant + OWNER membership + the
   * 14-day trial (once per user, TrialGrant). A business created by a direct
   * purchase gets its store once the plan is paid, or switches to the trial.
   */
  async createFirstStore(auth: AuthContext, dto: StoreFieldsDto) {
    try {
      const result = await this.prisma.$transaction(async (tx) => {
        // Serialize onboarding per user (double submit => second call sees the store).
        await tx.$queryRaw`SELECT id FROM users WHERE id = ${auth.userId}::uuid FOR UPDATE`;
        const membership = await tx.tenantMembership.findFirst({
          where: { userId: auth.userId },
          orderBy: { createdAt: 'asc' },
          select: { tenantId: true, tenant: { select: { _count: { select: { stores: true } }, subscription: true } } },
        });
        const now = new Date();
        const setup = membership
          ? await this.setUpPurchased(tx, auth, membership.tenantId, membership.tenant, dto, now)
          : await this.setUpNew(tx, auth, dto, now);
        const store = await createStore(tx, setup.tenantId, dto);
        return { ...setup, store };
      });

      await this.sessions.setActiveTenant(auth.sessionId, result.tenantId);
      this.logger.log(`Store created for tenant ${result.tenantId} (trial ${result.trialGranted ? 'granted' : 'not granted'})`);
      return result;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        // Concurrent onboarding with the same slug: nothing was persisted.
        throw new AppError(HttpStatus.CONFLICT, 'ALREADY_ONBOARDED', 'No se pudo crear la tienda. Intenta de nuevo.');
      }
      throw error;
    }
  }

  private async setUpNew(tx: Tx, auth: AuthContext, dto: StoreFieldsDto, now: Date): Promise<SetupResult> {
    const tenant = await tx.tenant.create({ data: { name: dto.name } });
    await tx.tenantMembership.create({ data: { tenantId: tenant.id, userId: auth.userId, role: 'OWNER' } });
    const trial = await createTrialSubscription(tx, { tenantId: tenant.id, userId: auth.userId, whatsapp: dto.whatsapp }, now);
    return { tenantId: tenant.id, trialGranted: trial.granted, trialEndsAt: trial.endsAt };
  }

  private async setUpPurchased(
    tx: Tx,
    auth: AuthContext,
    tenantId: string,
    tenant: { _count: { stores: number }; subscription: Prisma.SubscriptionGetPayload<object> | null },
    dto: StoreFieldsDto,
    now: Date,
  ): Promise<SetupResult> {
    const sub = tenant.subscription;
    if (tenant._count.stores > 0 || !sub) throw alreadyOnboarded();
    const status = effectiveStatus(sub, now);
    await tx.tenant.update({ where: { id: tenantId }, data: { name: dto.name } });
    if (isOperational(status)) return { tenantId, trialGranted: false, trialEndsAt: null };
    if (status !== 'PENDING_PAYMENT') {
      throw new AppError(HttpStatus.FORBIDDEN, 'PAYMENT_REQUIRED', 'Paga tu plan para configurar tu tienda.');
    }
    if (!(await trialAvailable(tx, auth.userId))) {
      throw new AppError(HttpStatus.FORBIDDEN, 'PAYMENT_REQUIRED', 'Ya usaste tu prueba gratis. Paga tu plan para configurar tu tienda.');
    }
    await replaceOpenRequest(tx, tenantId);
    const trial = await switchPendingToTrial(tx, { tenantId, userId: auth.userId, whatsapp: dto.whatsapp }, sub.id, now);
    return { tenantId, trialGranted: trial.granted, trialEndsAt: trial.endsAt };
  }
}
