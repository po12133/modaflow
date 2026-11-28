import { randomUUID } from 'node:crypto';
import { HttpStatus, Injectable } from '@nestjs/common';
import { AppError } from '../common/app-error.js';
import { Prisma } from '../generated/prisma/client.js';
import { imageKeys, processProductImage } from '../images/image-processing.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { fromCents } from '../sales/sale-math.js';
import { StorageService } from '../storage/storage.service.js';
import { effectiveStatus } from '../subscriptions/entitlement-rules.js';
import type { CreatePaymentRequestDto, PLATFORM_METHODS } from './dto/payments.dto.js';
import { DEFAULT_TIMEZONE, formatLocalDate, localDateOf } from '../common/zoned-time.js';
import { chargeForPlan } from './plan-change-charge.js';
import { PaymentInfoService } from './payment-info.service.js';
import { paymentInReview, replaceOpenRequest } from './open-request.js';
import { PAYMENT_SELECT, type PaymentRow } from './payment-select.js';

@Injectable()
export class PaymentRequestsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    private readonly settings: PaymentInfoService,
    private readonly notifications: NotificationsService,
  ) {}

  async view(row: PaymentRow) {
    const { receiptKey, planDiscountId, tenantDiscountId, ...rest } = row;
    return {
      ...rest,
      discountKey: planDiscountId ? `promo:${planDiscountId}` : tenantDiscountId ? `grant:${tenantDiscountId}` : 'none',
      amountExpected: rest.amountExpected?.toFixed(2) ?? null,
      amountConfirmed: rest.amountConfirmed?.toFixed(2) ?? null,
      listAmount: rest.listAmount?.toFixed(2) ?? null,
      hasReceipt: Boolean(receiptKey),
      receiptUrl: receiptKey ? await this.storage.privateFileUrl(imageKeys(receiptKey).main).catch(() => null) : null,
    };
  }

  async create(tenantId: string, userId: string, dto: CreatePaymentRequestDto) {
    const [plan, sub, info] = await Promise.all([
      this.prisma.plan.findUnique({ where: { code: dto.planCode } }),
      this.prisma.subscription.findUnique({ where: { tenantId }, include: { plan: true, planVersion: true } }),
      this.settings.paymentInfo(),
    ]);
    if (!plan || !plan.isActive || plan.isTrial || plan.priceCents <= 0) {
      throw new AppError(HttpStatus.BAD_REQUEST, 'PLAN_NOT_PAYABLE', 'Ese plan no se puede contratar.');
    }
    if (!sub) throw new AppError(HttpStatus.NOT_FOUND, 'SUBSCRIPTION_NOT_FOUND', 'La tienda no tiene una suscripción.');
    const now = new Date();
    const effective = effectiveStatus(sub, now);
    if (effective === 'SUSPENDED') {
      throw new AppError(HttpStatus.CONFLICT, 'SUBSCRIPTION_SUSPENDED', 'Tu negocio está suspendido. Escribe a soporte de ModaFlow.');
    }
    if (!info.methods.includes(dto.method)) {
      throw new AppError(HttpStatus.BAD_REQUEST, 'PAYMENT_METHOD_UNAVAILABLE', 'Ese método de pago no está disponible por ahora.');
    }
    try {
      const row = await this.prisma.$transaction(async (tx) => {
        await replaceOpenRequest(tx, tenantId);
        const today = formatLocalDate(localDateOf(now, DEFAULT_TIMEZONE));
        const charge = await chargeForPlan(tx, tenantId, sub, effective, plan.id, today, now, dto.discount);
        const d = charge.discount;
        return tx.planChangeRequest.create({
          data: {
            tenantId,
            requestedById: userId,
            fromPlanId: sub.planId,
            toPlanId: plan.id,
            planVersionId: charge.version.id,
            amountExpected: fromCents(charge.amountCents),
            chargeKind: charge.kind,
            method: dto.method,
            ...(d
              ? {
                  listAmount: fromCents(charge.listCents),
                  discountSource: d.source,
                  discountLabel: d.label,
                  planDiscountId: d.planDiscountId ?? null,
                  tenantDiscountId: d.tenantDiscountId ?? null,
                }
              : {}),
          },
          select: PAYMENT_SELECT,
        });
      });
      return this.view(row);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new AppError(HttpStatus.CONFLICT, 'PENDING_REQUEST_EXISTS', 'Ya tienes un pago pendiente. Intenta de nuevo en un momento.');
      }
      throw error;
    }
  }

  async list(tenantId: string) {
    const rows = await this.prisma.planChangeRequest.findMany({
      where: { tenantId, amountExpected: { not: null } },
      orderBy: { createdAt: 'desc' },
      take: 50,
      select: PAYMENT_SELECT,
    });
    return Promise.all(rows.map((r) => this.view(r)));
  }

  private async pending(tenantId: string, id: string) {
    const row = await this.prisma.planChangeRequest.findFirst({
      where: { id, tenantId, amountExpected: { not: null } },
      select: { ...PAYMENT_SELECT, tenantId: true },
    });
    if (!row) throw new AppError(HttpStatus.NOT_FOUND, 'PAYMENT_NOT_FOUND', 'No se encontró la solicitud de pago.');
    return row;
  }

  async get(tenantId: string, id: string) {
    const { tenantId: _t, ...row } = await this.pending(tenantId, id);
    return this.view(row);
  }

  async uploadReceipt(tenantId: string, id: string, file: Buffer) {
    this.storage.assertConfigured();
    const row = await this.pending(tenantId, id);
    if (row.status !== 'PENDING') throw this.locked();
    const processed = await processProductImage(file);
    const key = `tenants/${tenantId}/payments/${id}-${randomUUID()}`;
    const keys = imageKeys(key);
    await this.storage.put(keys.main, processed.main, processed.contentType);
    await this.storage.put(keys.thumb, processed.thumb, processed.contentType);
    const uploadedAt = new Date();
    const updated = await this.prisma.planChangeRequest.updateMany({
      where: { id, tenantId, status: 'PENDING' },
      data: { receiptKey: key, receiptUploadedAt: uploadedAt },
    });
    if (updated.count === 0) {
      await this.storage.deleteMany(Object.values(keys)).catch(() => undefined);
      throw this.locked();
    }
    if (row.receiptKey) await this.storage.deleteMany(Object.values(imageKeys(row.receiptKey))).catch(() => undefined);
    if (row.submittedAt) await this.notifyReviewChange(tenantId, row, uploadedAt, 'replaced');
    return this.get(tenantId, id);
  }

  /** Tells the team that a payment in review changed: new receipt, or withdrawn by the shop. */
  private async notifyReviewChange(tenantId: string, row: PaymentRow & { id: string }, at: Date, change: 'replaced' | 'canceled') {
    const tenant = await this.prisma.tenant.findUniqueOrThrow({ where: { id: tenantId }, select: { name: true } });
    const data = { tenantName: tenant.name, planName: row.toPlan.name, amount: row.amountExpected?.toFixed(2), requestId: row.id, [change]: true };
    await this.notifications.notify({
      audience: 'ADMIN',
      type: 'PAYMENT_SUBMITTED',
      dedupeKey: `admin:payment-${change === 'replaced' ? 'receipt-replaced' : 'canceled'}:${row.id}:${at.getTime()}`,
      data,
    });
  }

  async submit(tenantId: string, id: string) {
    const row = await this.pending(tenantId, id);
    if (row.status !== 'PENDING') throw this.locked();
    if (!row.receiptKey) throw new AppError(HttpStatus.BAD_REQUEST, 'RECEIPT_REQUIRED', 'Sube la imagen del comprobante antes de enviarlo.');
    if (!row.submittedAt) {
      await this.prisma.planChangeRequest.updateMany({ where: { id, tenantId, status: 'PENDING', submittedAt: null }, data: { submittedAt: new Date() } });
      const tenant = await this.prisma.tenant.findUniqueOrThrow({ where: { id: tenantId }, select: { name: true } });
      const data = { tenantName: tenant.name, planName: row.toPlan.name, amount: row.amountExpected?.toFixed(2), requestId: id };
      await this.notifications.notify({ audience: 'ADMIN', type: 'PAYMENT_SUBMITTED', dedupeKey: `admin:payment-submitted:${id}`, data });
      await this.notifications.notify({ audience: 'TENANT', tenantId, type: 'PAYMENT_SUBMITTED', dedupeKey: `tenant:payment-submitted:${id}`, data });
    }
    return this.get(tenantId, id);
  }

  async changeMethod(tenantId: string, id: string, method: (typeof PLATFORM_METHODS)[number]) {
    const [row, info] = await Promise.all([this.pending(tenantId, id), this.settings.paymentInfo()]);
    if (!info.methods.includes(method)) {
      throw new AppError(HttpStatus.BAD_REQUEST, 'PAYMENT_METHOD_UNAVAILABLE', 'Ese método de pago no está disponible por ahora.');
    }
    const updated = await this.prisma.planChangeRequest.updateMany({ where: { id, tenantId, status: 'PENDING', submittedAt: null }, data: { method } });
    if (updated.count === 0) throw row.status === 'PENDING' ? paymentInReview() : this.locked();
    return this.get(tenantId, id);
  }

  async cancel(tenantId: string, id: string) {
    const row = await this.pending(tenantId, id);
    const result = await this.prisma.planChangeRequest.updateMany({ where: { id, tenantId, status: 'PENDING' }, data: { status: 'CANCELED' } });
    if (result.count === 0) throw this.locked();
    if (row.submittedAt) await this.notifyReviewChange(tenantId, row, new Date(), 'canceled');
    return this.get(tenantId, id);
  }

  async periods(tenantId: string) {
    const rows = await this.prisma.subscriptionPeriod.findMany({
      where: { tenantId },
      orderBy: { periodStart: 'desc' },
      take: 50,
      select: { id: true, kind: true, periodStart: true, periodEnd: true, amount: true, plan: { select: { name: true } }, createdAt: true },
    });
    return rows.map((r) => ({ ...r, amount: r.amount.toFixed(2) }));
  }

  private locked() {
    return new AppError(HttpStatus.CONFLICT, 'PAYMENT_ALREADY_REVIEWED', 'Esta solicitud ya no se puede modificar.');
  }
}
