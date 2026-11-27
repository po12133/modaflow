import { HttpStatus, Injectable } from '@nestjs/common';
import { AppError } from '../../common/app-error.js';
import { formatLocalDate, localDateOf } from '../../common/zoned-time.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { fromCents } from '../../sales/sale-math.js';
import { AuditService } from '../audit/audit.service.js';

const cents = (value: { toNumber(): number }) => Math.round(value.toNumber() * 100);

@Injectable()
export class AdminCommissionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async list() {
    const [pending, paid] = await Promise.all([
      this.prisma.codeCommission.findMany({
        where: { status: 'PENDING' },
        orderBy: { createdAt: 'asc' },
        select: { payee: true, amount: true, createdAt: true, discountCode: { select: { code: true } } },
      }),
      this.prisma.codeCommission.findMany({
        where: { status: 'PAID' },
        orderBy: { paidAt: 'desc' },
        take: 30,
        select: {
          id: true,
          payee: true,
          amount: true,
          percent: true,
          paidAt: true,
          discountCode: { select: { code: true } },
          tenant: { select: { name: true } },
        },
      }),
    ]);
    const groups = new Map<string, { payee: string; count: number; totalCents: number; codes: Set<string>; since: Date }>();
    for (const c of pending) {
      const g = groups.get(c.payee) ?? { payee: c.payee, count: 0, totalCents: 0, codes: new Set<string>(), since: c.createdAt };
      g.count++;
      g.totalCents += cents(c.amount);
      g.codes.add(c.discountCode.code);
      groups.set(c.payee, g);
    }
    return {
      pending: [...groups.values()].map((g) => ({ payee: g.payee, count: g.count, total: fromCents(g.totalCents), codes: [...g.codes], since: g.since })),
      paid: paid.map(({ discountCode, tenant, amount, ...c }) => ({ ...c, amount: amount.toFixed(2), code: discountCode.code, tenant: tenant.name })),
    };
  }

  /** Pays every pending commission of one person at once: one platform expense groups them. */
  async pay(payee: string, actorId: string, ip: string | null) {
    return this.prisma.$transaction(async (tx) => {
      const rows = await tx.$queryRaw<{ id: string; amount: string; code: string }[]>`
        SELECT c.id, c.amount::text AS amount, d.code
        FROM admin.code_commissions c JOIN discount_codes d ON d.id = c.discount_code_id
        WHERE c.status = 'PENDING' AND c.payee = ${payee}
        FOR UPDATE OF c`;
      if (rows.length === 0) throw new AppError(HttpStatus.NOT_FOUND, 'DISCOUNT_NOT_FOUND', 'No hay comisiones pendientes para esa persona.');
      const totalCents = rows.reduce((sum, r) => sum + Math.round(Number(r.amount) * 100), 0);
      const total = fromCents(totalCents);
      const codes = [...new Set(rows.map((r) => r.code))].join(', ');
      const now = new Date();
      const expense = await tx.platformExpense.create({
        data: {
          status: 'PAID',
          billing: 'ONE_TIME',
          spentOn: new Date(`${formatLocalDate(localDateOf(now, 'America/La_Paz'))}T00:00:00Z`),
          concept: `Comisiones de ${payee}`.slice(0, 120),
          category: 'MARKETING',
          provider: payee.slice(0, 80),
          amount: total,
          currency: 'BOB',
          amountBob: total,
          note: `${rows.length} ${rows.length === 1 ? 'comisión' : 'comisiones'} por los códigos ${codes}`.slice(0, 500),
          createdById: actorId,
        },
        select: { id: true },
      });
      await tx.codeCommission.updateMany({ where: { id: { in: rows.map((r) => r.id) } }, data: { status: 'PAID', paidAt: now, expenseId: expense.id } });
      await this.audit.record(
        { actorId, action: 'COMMISSIONS_PAID', entityType: 'PlatformExpense', entityId: expense.id, after: { payee, total, count: rows.length, codes }, ip },
        tx,
      );
      return { expenseId: expense.id, payee, total, count: rows.length };
    });
  }
}
