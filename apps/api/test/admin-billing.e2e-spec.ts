import type { NestExpressApplication } from '@nestjs/platform-express';
import sharp from 'sharp';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AdminAppModule } from './../src/admin/admin-app.module.js';
import { encryptBackup, packBackup } from './../src/admin/backups/backup-format.js';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/app.setup.js';
import { generateToken, sha256 } from './../src/common/crypto.js';
import { DEFAULT_TIMEZONE, formatLocalDate, localDateOf } from './../src/common/zoned-time.js';
import { PrismaService } from './../src/prisma/prisma.service.js';
import { ownerPrisma, testModule, verifyPending } from './support/db.js';

Object.assign(process.env, {
  S3_ENDPOINT: process.env['S3_TEST_ENDPOINT'] ?? 'http://localhost:8333',
  S3_PUBLIC_ENDPOINT: '',
  S3_BUCKET: 'modaflow-test',
  S3_ACCESS_KEY_ID: process.env['S3_ACCESS_KEY_ID'] ?? 'modaflow-dev',
  S3_SECRET_ACCESS_KEY: process.env['S3_SECRET_ACCESS_KEY'] ?? 'modaflow-dev-secret',
  S3_AUTO_CREATE_BUCKET: 'true',
});

const run = Date.now().toString(36);
let ipCounter = 0;
const PASSWORD = 'Moda2026segura';
const STAFF_PASSWORD = 'Equipo2026segura';
const DAY = 86_400_000;

async function boot(module: typeof AppModule | typeof AdminAppModule, role: 'modaflow_app' | 'modaflow_admin') {
  const app = (await testModule(module, role).compile()).createNestApplication<NestExpressApplication>();
  configureApp(app);
  await app.init();
  return app;
}

describe('SaaS administration and billing (e2e, separate admin system)', () => {
  let shopApp: NestExpressApplication;
  let adminApp: NestExpressApplication;
  let prisma: PrismaService;
  let receipt: Buffer;

  const agent = (server: App = shopApp.getHttpServer()) => {
    const ip = `198.22.${Math.floor(ipCounter / 250)}.${(ipCounter++ % 250) + 1}`;
    const a = request.agent(server);
    return {
      get: (url: string) => a.get(url).set('X-Forwarded-For', ip),
      post: (url: string) => a.post(url).set('X-Forwarded-For', ip),
      patch: (url: string) => a.patch(url).set('X-Forwarded-For', ip),
      delete: (url: string) => a.delete(url).set('X-Forwarded-For', ip),
    };
  };
  type Agent = ReturnType<typeof agent>;
  const adminAgent = () => agent(adminApp.getHttpServer());

  async function account(name: string) {
    const a = agent();
    const email = `${name}.${run}.${ipCounter}@e2e.test`;
    await a
      .post('/auth/register')
      .send({ name: `${name} Rojas`, email, password: PASSWORD })
      .expect(201);
    await verifyPending();
    return { a, email, userId: (await prisma.user.findUniqueOrThrow({ where: { email } })).id };
  }

  async function store(name: string) {
    const acc = await account(name);
    const res = await acc.a
      .post('/onboarding')
      .send({ name: `Tienda ${name} ${run}`, whatsapp: `6${Math.floor(1_000_000 + Math.random() * 8_999_999)}`, city: 'Sucre', primaryColor: '#6C4CF5' })
      .expect(201);
    return { ...acc, tenantId: res.body.tenantId as string };
  }

  async function staff(name: string, role: 'SUPERADMIN' | 'SUPPORT' = 'SUPERADMIN') {
    const email = `${name}.${run}.${ipCounter}@equipo.test`;
    const member = await prisma.staff.create({ data: { email, name: `${name} Equipo`, role }, select: { id: true } });
    const token = generateToken();
    await prisma.staffSetupToken.create({ data: { staffId: member.id, tokenHash: sha256(token), expiresAt: new Date(Date.now() + DAY) } });
    const a = adminAgent();
    await a.post('/auth/setup-password').send({ token, password: STAFF_PASSWORD }).expect(204);
    await a.post('/auth/login').send({ email, password: STAFF_PASSWORD }).expect(200);
    return { a, email, staffId: member.id, token };
  }

  async function payment(owner: Agent, planCode = 'pro', method = 'QR') {
    const req = (await owner.post('/subscription/payment-requests').send({ planCode, method }).expect(201)).body;
    await owner.post(`/subscription/payment-requests/${req.id}/receipt`).attach('file', receipt, 'comprobante.png').expect(201);
    return (await owner.post(`/subscription/payment-requests/${req.id}/submit`).expect(200)).body as { id: string; amountExpected: string; status: string };
  }

  let admin: Awaited<ReturnType<typeof staff>>;

  beforeAll(async () => {
    shopApp = await boot(AppModule, 'modaflow_app');
    adminApp = await boot(AdminAppModule, 'modaflow_admin');
    prisma = ownerPrisma();
    receipt = await sharp({ create: { width: 40, height: 40, channels: 3, background: '#2357b8' } })
      .png()
      .toBuffer();
    admin = await staff('admin');
    await admin.a
      .patch('/admin/settings')
      .send({
        qrEnabled: true,
        transferEnabled: true,
        accountHolder: 'ModaFlow SRL',
        bankName: 'Banco de Prueba',
        accountNumber: '100200300',
        paymentInstructions: 'Envía el comprobante.',
      })
      .expect(200);
  });

  afterAll(async () => {
    await prisma.$disconnect();
    await shopApp.close();
    await adminApp.close();
  });

  it('keeps the systems apart: no admin routes for subscribers, separate accounts and cookies', async () => {
    const user = async (app: NestExpressApplication) => (await app.get(PrismaService).$queryRaw<{ u: string }[]>`SELECT current_user AS u`)[0]?.u;
    expect([await user(shopApp), await user(adminApp)]).toEqual(['modaflow_app', 'modaflow_admin']);
    const owner = await store('intrusa');
    await owner.a.get('/admin/dashboard').expect(404);
    await owner.a.post('/admin/payments/00000000-0000-4000-8000-000000000000/approve').send({ amountVerified: true }).expect(404);
    await adminAgent().get('/admin/dashboard').expect(401);
    expect((await adminAgent().post('/auth/login').send({ email: owner.email, password: PASSWORD }).expect(401)).body.code).toBe('INVALID_CREDENTIALS');
    const shopCookie = (await agent().post('/auth/login').send({ email: owner.email, password: PASSWORD }).expect(200)).headers[
      'set-cookie'
    ] as unknown as string[];
    await request(adminApp.getHttpServer()).get('/admin/dashboard').set('Cookie', shopCookie).expect(401);
    const staffCookie = (await adminAgent().post('/auth/login').send({ email: admin.email, password: STAFF_PASSWORD }).expect(200)).headers[
      'set-cookie'
    ] as unknown as string[];
    expect(staffCookie.join(';')).toMatch(/mf_admin_session=.*HttpOnly.*SameSite=Strict/i);
    await request(shopApp.getHttpServer()).get('/auth/me').set('Cookie', staffCookie).expect(401);
    await agent().post('/auth/register').send({ name: 'Equipo Falso', email: admin.email, password: PASSWORD }).expect(201);
    await verifyPending();
    expect(await prisma.staff.count({ where: { email: admin.email } })).toBe(1);

    const support = await staff('soporte', 'SUPPORT');
    await support.a.get('/admin/tenants').expect(200);
    expect((await support.a.patch('/admin/settings').send({ trialDays: 20 }).expect(403)).body.code).toBe('FORBIDDEN_STAFF_ROLE');
    expect((await admin.a.get('/admin/dashboard').expect(200)).body.kpis).toHaveProperty('mrr');
    expect((await admin.a.get('/auth/me').expect(200)).body).toMatchObject({ email: admin.email, role: 'SUPERADMIN' });
  });

  it('setup links are single-use, staff passwords are strong and logins lock after repeated failures', async () => {
    expect((await adminAgent().post('/auth/setup-password').send({ token: admin.token, password: 'Otra2026segura!' }).expect(400)).body.code).toBe(
      'INVALID_SETUP_TOKEN',
    );
    const shortEmail = `corta.${run}@equipo.test`;
    const member = await prisma.staff.create({ data: { email: shortEmail, name: 'Corta Equipo', role: 'SUPPORT' }, select: { id: true } });
    const token = generateToken();
    await prisma.staffSetupToken.create({ data: { staffId: member.id, tokenHash: sha256(token), expiresAt: new Date(Date.now() + DAY) } });
    expect((await adminAgent().post('/auth/setup-password').send({ token, password: 'Corta2026' }).expect(400)).body.code).toBe('VALIDATION_ERROR');
    await adminAgent().post('/auth/login').send({ email: shortEmail, password: 'Corta2026' }).expect(401);

    const target = await staff('bloqueo', 'SUPPORT');
    for (let i = 0; i < 5; i++) await adminAgent().post('/auth/login').send({ email: target.email, password: 'Incorrecta2026x' }).expect(401);
    expect((await adminAgent().post('/auth/login').send({ email: target.email, password: STAFF_PASSWORD }).expect(429)).body.code).toBe('ACCOUNT_LOCKED');
    expect(await prisma.adminAuditLog.count({ where: { actorId: target.staffId, action: 'STAFF_LOCKED' } })).toBe(1);

    const changer = await staff('cambio', 'SUPPORT');
    await changer.a.post('/auth/password').send({ currentPassword: 'mala', newPassword: 'Nueva2026segura' }).expect(400);
    await changer.a.post('/auth/password').send({ currentPassword: STAFF_PASSWORD, newPassword: 'Nueva2026segura' }).expect(204);
    await adminAgent().post('/auth/login').send({ email: changer.email, password: 'Nueva2026segura' }).expect(200);
  });

  it('imports encrypted backups into S3, downloads and deletes them; only superadmins act', async () => {
    const support = await staff('bksoporte', 'SUPPORT');
    const status = (await support.a.get('/admin/backups').expect(200)).body;
    expect(status.ready).toMatchObject({ database: false, encryption: true });
    await support.a.post('/admin/backups').expect(403);
    expect((await admin.a.post('/admin/backups').expect(503)).body.code).toBe('BACKUP_NOT_CONFIGURED');

    const manifest = {
      format: 1 as const,
      createdAt: '2026-11-10T04:00:00.000Z',
      createdBy: 'otro@equipo.test',
      database: { name: 'modaflow', bytes: 4, tool: 'pg_dump 18' },
      files: { count: 2, bytes: 300, prefix: '', items: [] },
    };
    const file = encryptBackup(packBackup(manifest, Buffer.from('DUMP')), process.env['BACKUP_ENCRYPTION_KEY']!);
    expect((await admin.a.post('/admin/backups/import').attach('file', Buffer.from('no soy un backup'), 'x.mfbackup').expect(400)).body.code).toBe(
      'INVALID_BACKUP',
    );
    await support.a.post('/admin/backups/import').attach('file', file, 'b.mfbackup').expect(403);
    const { id } = (await admin.a.post('/admin/backups/import').attach('file', file, 'b.mfbackup').expect(201)).body as { id: string };

    const item = ((await admin.a.get('/admin/backups').expect(200)).body.items as { id: string }[]).find((b) => b.id === id);
    expect(item).toMatchObject({
      status: 'COMPLETED',
      source: 'IMPORTED',
      downloadable: true,
      sizeBytes: file.length,
      fileCount: 2,
      startedAt: manifest.createdAt,
    });
    const row = await prisma.backup.findUniqueOrThrow({ where: { id } });
    expect(row.storageKey).toBe(`backups/${id}.mfbackup`);

    const link = (await admin.a.post(`/admin/backups/${id}/download`).expect(200)).body as { url: string; fileName: string };
    expect(link.fileName).toBe('modaflow-backup-20261110-0400.mfbackup');
    const stored = Buffer.from(await (await fetch(link.url)).arrayBuffer());
    expect(stored.equals(file)).toBe(true);

    expect(status.ready.restore).toBe(false);
    expect((await admin.a.post(`/admin/backups/${id}/restore`).send({ confirm: 'si', password: STAFF_PASSWORD }).expect(400)).body.code).toBe(
      'VALIDATION_ERROR',
    );
    await support.a.post(`/admin/backups/${id}/restore`).send({ confirm: 'RESTAURAR', password: STAFF_PASSWORD }).expect(403);
    expect((await admin.a.post(`/admin/backups/${id}/restore`).send({ confirm: 'RESTAURAR', password: STAFF_PASSWORD }).expect(503)).body.code).toBe(
      'BACKUP_NOT_CONFIGURED',
    );

    await admin.a.delete(`/admin/backups/${id}`).expect(204);
    expect(await prisma.backup.count({ where: { id } })).toBe(0);
    expect(await prisma.adminAuditLog.count({ where: { entityId: id, action: { in: ['BACKUP_IMPORTED', 'BACKUP_DOWNLOADED', 'BACKUP_DELETED'] } } })).toBe(3);
  });

  it('shows each plan version its own payment QR and falls back to the general one', async () => {
    type VersionQr = { id: string; code: string; planCode: string; isCurrent: boolean; qrImageUrl: string | null };
    const premium = await prisma.plan.findUniqueOrThrow({ where: { code: 'premium' } });
    await prisma.planVersion.updateMany({ where: { planId: premium.id }, data: { paymentQrKey: null, paymentQrExpiresOn: null } });
    const old = await prisma.planVersion.findFirstOrThrow({ where: { planId: premium.id }, orderBy: { version: 'desc' } });
    const trial = await prisma.planVersion.findFirstOrThrow({ where: { isTrial: true } });
    const general = (await prisma.platformSettings.findUniqueOrThrow({ where: { id: 1 } })).qrImageKey;
    const support = await staff('qrsoporte', 'SUPPORT');
    await support.a.post(`/admin/settings/plan-qrs/${old.id}`).attach('file', receipt, 'qr.png').expect(403);
    await admin.a.post(`/admin/settings/plan-qrs/${trial.id}`).attach('file', receipt, 'qr.png').expect(404);
    await admin.a.post('/admin/settings/plan-qrs/premium').attach('file', receipt, 'qr.png').expect(400);

    const list = (await admin.a.post(`/admin/settings/plan-qrs/${old.id}`).attach('file', receipt, 'qr.png').expect(201)).body as VersionQr[];
    const oldQr = `qr-${old.code.toLowerCase()}-`;
    expect(list.find((v) => v.id === old.id)?.qrImageUrl).toContain(oldQr);
    expect(list.some((v) => v.planCode === 'gratis')).toBe(false);
    expect(await prisma.adminAuditLog.count({ where: { action: 'PLAN_PAYMENT_QR_UPDATED', entityId: old.id } })).toBeGreaterThan(0);

    const loyal = await store('qrfiel');
    expect((await loyal.a.get('/subscription/payment-info?plan=premium').expect(200)).body.qrImageUrl).toContain(oldQr);
    const fallback = (await loyal.a.get('/subscription/payment-info?plan=basico').expect(200)).body.qrImageUrl as string | null;
    expect(Boolean(fallback)).toBe(Boolean(general));
    if (fallback) expect(fallback).not.toContain(oldQr);
    await admin.a
      .post(`/admin/payments/${(await payment(loyal.a, 'premium')).id}/approve`)
      .send({ amountVerified: true })
      .expect(200);

    try {
      await admin.a
        .post(`/admin/plans/${premium.id}/versions`)
        .send({ priceCents: premium.priceCents + 1000, reason: 'Nuevo precio de lista', keepPrevious: 'FOREVER' })
        .expect(201);
      const current = await prisma.planVersion.findFirstOrThrow({ where: { planId: premium.id }, orderBy: { version: 'desc' } });
      const versions = (await admin.a.get('/admin/settings/plan-qrs').expect(200)).body as VersionQr[];
      expect(versions.find((v) => v.id === current.id)).toMatchObject({ isCurrent: true, qrImageUrl: null });
      expect(versions.find((v) => v.id === old.id)).toMatchObject({ isCurrent: false });

      const newcomer = await store('qrnuevo');
      expect(Boolean((await newcomer.a.get('/subscription/payment-info?plan=premium').expect(200)).body.qrImageUrl)).toBe(Boolean(general));
      expect((await loyal.a.get('/subscription/payment-info?plan=premium').expect(200)).body.qrImageUrl).toContain(oldQr);

      await admin.a.post(`/admin/settings/plan-qrs/${current.id}`).attach('file', receipt, 'qr.png').expect(201);
      const newQr = `qr-${current.code.toLowerCase()}-`;
      const request = (await newcomer.a.post('/subscription/payment-requests').send({ planCode: 'premium', method: 'QR' }).expect(201)).body;
      expect((await newcomer.a.get(`/subscription/payment-info?request=${request.id}`).expect(200)).body.qrImageUrl).toContain(newQr);
      expect((await loyal.a.get(`/subscription/payment-info?request=${request.id}`).expect(200)).body.qrImageUrl ?? '').not.toContain(newQr);
      expect((await loyal.a.get('/subscription/payment-info?plan=premium').expect(200)).body.qrImageUrl).toContain(oldQr);

      await admin.a.delete(`/admin/settings/plan-qrs/${old.id}`).expect(200);
      expect((await prisma.planVersion.findUniqueOrThrow({ where: { id: old.id } })).paymentQrKey).toBeNull();
      expect(Boolean((await loyal.a.get('/subscription/payment-info?plan=premium').expect(200)).body.qrImageUrl)).toBe(Boolean(general));
      await newcomer.a.post(`/subscription/payment-requests/${request.id}/cancel`).expect(200);
    } finally {
      await admin.a.patch(`/admin/plans/${premium.id}`).send({ priceCents: premium.priceCents, reason: 'Volver al precio de prueba' }).expect(200);
    }
  });

  it('payment request → receipt → concurrent approval activates exactly once', async () => {
    const shop = await store('pago');
    const info = (await shop.a.get('/subscription/payment-info').expect(200)).body;
    expect(info).toMatchObject({ methods: ['QR', 'TRANSFER'], accountHolder: 'ModaFlow SRL' });
    const first = (await shop.a.post('/subscription/payment-requests').send({ planCode: 'basico', method: 'QR' }).expect(201)).body;
    const req = (await shop.a.post('/subscription/payment-requests').send({ planCode: 'pro', method: 'QR' }).expect(201)).body;
    expect(req).toMatchObject({ status: 'PENDING', amountExpected: '69.00', hasReceipt: false });
    expect((await shop.a.get(`/subscription/payment-requests/${first.id}`).expect(200)).body.status).toBe('CANCELED');
    expect((await shop.a.patch(`/subscription/payment-requests/${req.id}/method`).send({ method: 'TRANSFER' }).expect(200)).body.method).toBe('TRANSFER');
    expect((await shop.a.patch(`/subscription/payment-requests/${req.id}/method`).send({ method: 'QR' }).expect(200)).body).toMatchObject({
      method: 'QR',
      amountExpected: '69.00',
    });
    expect((await shop.a.post(`/subscription/payment-requests/${req.id}/submit`).expect(400)).body.code).toBe('RECEIPT_REQUIRED');
    expect((await admin.a.post(`/admin/payments/${req.id}/approve`).send({ amountVerified: true }).expect(409)).body.code).toBe('RECEIPT_REQUIRED');
    await shop.a.post(`/subscription/payment-requests/${req.id}/receipt`).attach('file', receipt, 'c.png').expect(201);
    await shop.a.post(`/subscription/payment-requests/${req.id}/submit`).expect(200);
    expect(await prisma.notification.count({ where: { dedupeKey: `admin:payment-submitted:${req.id}` } })).toBe(1);
    expect((await shop.a.post('/subscription/payment-requests').send({ planCode: 'basico', method: 'QR' }).expect(409)).body.code).toBe('PAYMENT_IN_REVIEW');
    expect((await shop.a.patch(`/subscription/payment-requests/${req.id}/method`).send({ method: 'TRANSFER' }).expect(409)).body.code).toBe(
      'PAYMENT_IN_REVIEW',
    );
    expect((await admin.a.get(`/admin/payments/${req.id}`).expect(200)).body.receiptUrl).toBeTruthy();

    await admin.a.post(`/admin/payments/${req.id}/approve`).send({ amountVerified: false }).expect(400);
    const results = await Promise.all([1, 2, 3].map(() => admin.a.post(`/admin/payments/${req.id}/approve`).send({ amountVerified: true })));
    expect(results.map((r) => r.status).sort((x, y) => x - y)).toEqual([200, 409, 409]);
    expect(await prisma.subscriptionPeriod.count({ where: { paymentRequestId: req.id } })).toBe(1);
    expect((await shop.a.get('/subscription').expect(200)).body).toMatchObject({ status: 'ACTIVE', plan: { code: 'pro' } });
    const approved = await prisma.planChangeRequest.findUniqueOrThrow({ where: { id: req.id } });
    expect([approved.status, approved.amountConfirmed?.toFixed(2), approved.reviewedById]).toEqual(['APPROVED', '69.00', admin.staffId]);
    expect(await prisma.adminAuditLog.count({ where: { entityId: req.id, action: 'PAYMENT_APPROVED', actorId: admin.staffId } })).toBe(1);
    expect(
      await prisma.subscriptionHistory.count({ where: { tenantId: shop.tenantId, action: 'ACTIVATED', actorStaffId: admin.staffId, actorId: null } }),
    ).toBe(1);
    expect((await shop.a.get('/notifications').expect(200)).body.items.map((n: { type: string }) => n.type)).toContain('PAYMENT_APPROVED');

    const period = await prisma.subscriptionPeriod.findFirstOrThrow({ where: { paymentRequestId: req.id } });
    const renewal = await payment(shop.a, 'pro');
    await admin.a.post(`/admin/payments/${renewal.id}/approve`).send({ amountVerified: true }).expect(200);
    const second = await prisma.subscriptionPeriod.findFirstOrThrow({ where: { paymentRequestId: renewal.id } });
    expect(second.kind).toBe('RENEWAL');
    expect(second.periodStart.toISOString()).toBe(period.periodEnd.toISOString());
    const s = await prisma.subscription.findUniqueOrThrow({ where: { tenantId: shop.tenantId } });
    expect(s.currentPeriodEnd.toISOString()).toBe(second.periodEnd.toISOString());

    const other = await store('ajena');
    await other.a.get(`/subscription/payment-requests/${req.id}`).expect(404);
  });

  it('rejects with reason and cannot be approved afterwards', async () => {
    const shop = await store('rechazo');
    const req = await payment(shop.a, 'basico', 'TRANSFER');
    await admin.a.post(`/admin/payments/${req.id}/reject`).send({ reason: 'El comprobante no coincide' }).expect(200);
    expect((await admin.a.post(`/admin/payments/${req.id}/approve`).send({ amountVerified: true }).expect(409)).body.code).toBe('PAYMENT_ALREADY_REVIEWED');
    expect((await shop.a.get('/subscription').expect(200)).body.status).toBe('TRIALING');
    expect((await shop.a.get(`/subscription/payment-requests/${req.id}`).expect(200)).body).toMatchObject({
      status: 'REJECTED',
      reviewNote: 'El comprobante no coincide',
    });
  });

  it('versions plan prices without touching contracted periods', async () => {
    const shop = await store('version');
    const first = await payment(shop.a, 'pro');
    await admin.a.post(`/admin/payments/${first.id}/approve`).send({ amountVerified: true }).expect(200);
    const pro = await prisma.plan.findUniqueOrThrow({ where: { code: 'pro' } });
    const versionsBefore = await prisma.planVersion.count({ where: { planId: pro.id } });
    try {
      await admin.a
        .post(`/admin/plans/${pro.id}/versions`)
        .send({ priceCents: 7900, reason: 'Nuevo precio de lista', keepPrevious: 'UNTIL', honoredUntil: '2020-01-01' })
        .expect(400);
      await admin.a.post(`/admin/plans/${pro.id}/versions`).send({ priceCents: 7900, reason: 'Nuevo precio de lista', keepPrevious: 'FOREVER' }).expect(201);
      expect(await prisma.planVersion.count({ where: { planId: pro.id } })).toBe(versionsBefore + 1);
      const sub = await prisma.subscription.findUniqueOrThrow({ where: { tenantId: shop.tenantId }, include: { planVersion: true } });
      expect(sub.planVersion?.priceCents).toBe(6900);
      const next = (await shop.a.post('/subscription/payment-requests').send({ planCode: 'pro', method: 'QR' }).expect(201)).body;
      expect(next.amountExpected).toBe('69.00');
      expect((await agent().get('/plans').expect(200)).body.find((p: { code: string }) => p.code === 'pro').priceCents).toBe(7900);
      const versions = (await admin.a.get(`/admin/plans/${pro.id}/versions`).expect(200)).body;
      expect(versions[0]).toMatchObject({ priceCents: 7900, createdBy: { name: 'admin Equipo' } });
      await admin.a.patch(`/admin/plans/${pro.id}`).send({ maxProducts: pro.maxProducts, reason: 'Corrección sin versión nueva' }).expect(200);
      expect(await prisma.planVersion.count({ where: { planId: pro.id } })).toBe(versionsBefore + 1);
    } finally {
      await admin.a.patch(`/admin/plans/${pro.id}`).send({ priceCents: 6900, reason: 'Volver al precio de prueba' }).expect(200);
    }
  });

  it('suspends, blocks operations and the catalog, then reactivates', async () => {
    const shop = await store('suspendida');
    await admin.a.patch(`/admin/tenants/${shop.tenantId}/status`).send({ action: 'SUSPEND', reason: 'Revisión de cuenta' }).expect(200);
    expect((await shop.a.get('/subscription').expect(200)).body).toMatchObject({ status: 'SUSPENDED', isOperational: false });
    expect(
      (
        await shop.a
          .post('/products')
          .send({ name: 'Blusa', salePrice: '50', variants: [{ quantity: 1 }] })
          .expect(403)
      ).body.code,
    ).toBe('SUBSCRIPTION_INACTIVE');
    const slug = (await prisma.store.findFirstOrThrow({ where: { tenantId: shop.tenantId } })).slug;
    await agent().get(`/public/stores/${slug}`).expect(404);
    expect((await shop.a.post('/subscription/payment-requests').send({ planCode: 'pro', method: 'QR' }).expect(409)).body.code).toBe('SUBSCRIPTION_SUSPENDED');
    await admin.a.patch(`/admin/tenants/${shop.tenantId}/status`).send({ action: 'SUSPEND', reason: 'Otra vez' }).expect(409);
    await admin.a.patch(`/admin/tenants/${shop.tenantId}/status`).send({ action: 'REACTIVATE', reason: 'Revisión terminada' }).expect(200);
    expect((await shop.a.get('/subscription').expect(200)).body.status).toBe('TRIALING');
    expect(await prisma.subscriptionHistory.count({ where: { tenantId: shop.tenantId, action: { in: ['SUSPENDED', 'REACTIVATED'] } } })).toBe(2);
    const detail = (await admin.a.get(`/admin/tenants/${shop.tenantId}`).expect(200)).body;
    expect(detail.subscriptionHistory[0].actorStaff).toMatchObject({ name: 'admin Equipo' });
  });

  it('expiry job persists expirations once and notifies without duplicates', async () => {
    const ending = await store('porvencer');
    const expired = await store('vencida');
    await prisma.subscription.update({ where: { tenantId: ending.tenantId }, data: { currentPeriodEnd: new Date(Date.now() + 2 * DAY) } });
    await prisma.subscription.update({ where: { tenantId: expired.tenantId }, data: { currentPeriodEnd: new Date(Date.now() - 1000) } });
    expect((await expired.a.get('/subscription').expect(200)).body.status).toBe('EXPIRED');
    await admin.a.post('/admin/jobs/subscription-expiry').expect(200);
    await admin.a.post('/admin/jobs/subscription-expiry').expect(200);
    expect((await prisma.subscription.findUniqueOrThrow({ where: { tenantId: expired.tenantId } })).status).toBe('EXPIRED');
    expect(await prisma.subscriptionHistory.count({ where: { tenantId: expired.tenantId, action: 'EXPIRED' } })).toBe(1);
    expect(await prisma.notification.count({ where: { tenantId: expired.tenantId, type: 'TRIAL_EXPIRED' } })).toBe(1);
    expect(await prisma.notification.count({ where: { tenantId: ending.tenantId, type: 'TRIAL_ENDING' } })).toBe(1);
    const ext = await prisma.subscription.findUniqueOrThrow({ where: { tenantId: expired.tenantId } });
    await admin.a.post(`/admin/subscriptions/${ext.id}/extend-trial`).send({ days: 7, reason: 'Cliente pidió más tiempo' }).expect(200);
    expect((await expired.a.get('/subscription').expect(200)).body.status).toBe('TRIALING');
    expect(await prisma.subscriptionPeriod.count({ where: { tenantId: expired.tenantId, kind: 'EXTENSION', createdById: admin.staffId } })).toBe(1);
  });

  it('manual plan change records the payment for the owner; user suspension closes sessions', async () => {
    const shop = await store('manual');
    const sub = await prisma.subscription.findUniqueOrThrow({ where: { tenantId: shop.tenantId } });
    const res = (
      await admin.a
        .post(`/admin/subscriptions/${sub.id}/change-plan`)
        .send({ planCode: 'basico', method: 'TRANSFER', amountVerified: true, reason: 'Pago en efectivo en oficina' })
        .expect(201)
    ).body;
    expect(res.period).toMatchObject({ kind: 'ACTIVATION', amount: '30.00' });
    expect((await shop.a.get('/subscription').expect(200)).body.plan.code).toBe('basico');
    const manual = await prisma.planChangeRequest.findUniqueOrThrow({ where: { id: res.paymentRequestId } });
    expect([manual.requestedById, manual.reviewedById]).toEqual([shop.userId, admin.staffId]);

    await admin.a.patch(`/admin/users/${shop.userId}/status`).send({ status: 'SUSPENDED', reason: 'Uso indebido' }).expect(200);
    await shop.a.get('/auth/me').expect(401);
    expect((await agent().post('/auth/login').send({ email: shop.email, password: PASSWORD }).expect(403)).body.code).toBe('ACCOUNT_SUSPENDED');
    const detail = (await admin.a.get(`/admin/users/${shop.userId}`).expect(200)).body;
    expect(JSON.stringify(detail)).not.toMatch(/passwordHash|password_hash|globalRole/);
    await admin.a.patch(`/admin/users/${shop.userId}/status`).send({ status: 'ACTIVE', reason: 'Revisado' }).expect(200);
    await agent().post('/auth/login').send({ email: shop.email, password: PASSWORD }).expect(200);
  });

  it('audit log is append-only and revenue only counts approved payments', async () => {
    const log = await prisma.adminAuditLog.findFirstOrThrow({ where: { actorId: admin.staffId } });
    await expect(prisma.$executeRaw`UPDATE admin.audit_logs SET reason = 'x' WHERE id = ${log.id}::uuid`).rejects.toThrow(/append-only/);
    await expect(prisma.$executeRaw`DELETE FROM admin.audit_logs WHERE id = ${log.id}::uuid`).rejects.toThrow(/append-only/);

    const before = (await admin.a.get('/admin/dashboard').expect(200)).body.kpis;
    const shop = await store('pendiente');
    await payment(shop.a, 'premium');
    const after = (await admin.a.get('/admin/dashboard').expect(200)).body.kpis;
    expect(after.revenueTotal).toBe(before.revenueTotal);
    expect(after.pendingPayments.count).toBe(before.pendingPayments.count + 1);
    const [{ total }] = await prisma.$queryRaw<
      { total: string }[]
    >`SELECT coalesce(sum(amount_confirmed), 0)::text AS total FROM plan_change_requests WHERE status = 'APPROVED'`;
    expect(Number(after.revenueTotal)).toBeCloseTo(Number(total), 2);
    const [{ mrr }] = await prisma.$queryRaw<
      { mrr: string }[]
    >`SELECT coalesce(sum(v.price_cents), 0)::text AS mrr FROM subscriptions s JOIN plan_versions v ON v.id = s.plan_version_id JOIN plans p ON p.id = s.plan_id
      WHERE s.status = 'ACTIVE' AND s.current_period_end > now() AND NOT p.is_trial AND v.billing_period = 'MONTHLY'`;
    expect(Math.round(Number(after.mrr) * 100)).toBe(Number(mrr));
    const stats = (await admin.a.get('/admin/statistics?period=this_month').expect(200)).body;
    expect(stats.usage).toHaveProperty('salesRegistered');
    expect(JSON.stringify(stats.usage)).not.toMatch(/total|profit|amount/i);
    const audit = (await admin.a.get('/admin/audit?action=PAYMENT_APPROVED').expect(200)).body;
    expect(audit.items[0].actor).toMatchObject({ name: 'admin Equipo' });
  });
  it('direct purchase: no store and no panel data until the first payment is approved', async () => {
    const buyer = await account('compra');
    const checkout = (await buyer.a.post('/onboarding/checkout').send({ planCode: 'pro' }).expect(201)).body;
    expect(checkout.paymentId).toBeTruthy();
    expect((await buyer.a.get('/auth/me').expect(200)).body).toMatchObject({ needsOnboarding: false, membership: { hasStore: false }, trialAvailable: true });
    expect((await buyer.a.get('/subscription').expect(200)).body).toMatchObject({ status: 'PENDING_PAYMENT', isOperational: false, plan: { code: 'pro' } });
    expect((await buyer.a.get('/products').expect(403)).body.code).toBe('SUBSCRIPTION_INACTIVE');
    expect((await buyer.a.post('/onboarding/checkout').send({ planCode: 'basico' }).expect(409)).body.code).toBe('ALREADY_ONBOARDED');

    const basico = (await buyer.a.post('/subscription/payment-requests').send({ planCode: 'basico', method: 'QR' }).expect(201)).body;
    expect((await buyer.a.get(`/subscription/payment-requests/${checkout.paymentId}`).expect(200)).body.status).toBe('CANCELED');
    await buyer.a.post(`/subscription/payment-requests/${basico.id}/receipt`).attach('file', receipt, 'c.png').expect(201);
    await buyer.a.post(`/subscription/payment-requests/${basico.id}/submit`).expect(200);
    const storeBody = { name: `Tienda compra ${run}`, whatsapp: `6${Math.floor(1_000_000 + Math.random() * 8_999_999)}`, city: 'Sucre' };
    expect((await buyer.a.post('/onboarding').send(storeBody).expect(409)).body.code).toBe('PAYMENT_IN_REVIEW');

    await admin.a.post(`/admin/payments/${basico.id}/approve`).send({ amountVerified: true }).expect(200);
    expect((await buyer.a.get('/subscription').expect(200)).body).toMatchObject({ status: 'ACTIVE', isOperational: true, plan: { code: 'basico' } });
    const setup = (await buyer.a.post('/onboarding').send(storeBody).expect(201)).body;
    expect(setup).toMatchObject({ tenantId: checkout.tenantId, trialGranted: false });
    expect((await buyer.a.get('/auth/me').expect(200)).body.membership.hasStore).toBe(true);
    await buyer.a.get('/products').expect(200);
    expect((await buyer.a.get('/subscription').expect(200)).body.plan.code).toBe('basico');
  });

  it('direct purchase can switch to the free trial before paying', async () => {
    const buyer = await account('cambia');
    const checkout = (await buyer.a.post('/onboarding/checkout').send({ planCode: 'premium' }).expect(201)).body;
    const storeBody = { name: `Tienda prueba ${run}`, whatsapp: `6${Math.floor(1_000_000 + Math.random() * 8_999_999)}` };
    await buyer.a.post(`/subscription/payment-requests/${checkout.paymentId}/receipt`).attach('file', receipt, 'c.png').expect(201);
    await buyer.a.post(`/subscription/payment-requests/${checkout.paymentId}/submit`).expect(200);
    expect((await buyer.a.post('/onboarding').send(storeBody).expect(409)).body.code).toBe('PAYMENT_IN_REVIEW');
    expect((await buyer.a.post('/subscription/payment-requests').send({ planCode: 'pro', method: 'QR' }).expect(409)).body.code).toBe('PAYMENT_IN_REVIEW');
    expect((await buyer.a.post(`/subscription/payment-requests/${checkout.paymentId}/cancel`).expect(200)).body.status).toBe('CANCELED');
    expect(await prisma.notification.count({ where: { dedupeKey: { startsWith: `admin:payment-canceled:${checkout.paymentId}:` } } })).toBe(1);
    expect((await buyer.a.post('/onboarding').send(storeBody).expect(201)).body).toMatchObject({ tenantId: checkout.tenantId, trialGranted: true });
    expect((await buyer.a.get('/subscription').expect(200)).body).toMatchObject({ status: 'TRIALING', plan: { code: 'gratis' } });
  });

  it('lets the shop pick one of its coupons; the launch promotion only before its first paid plan', async () => {
    type Options = { planCode: string; listAmount: string; best: string | null; options: { key: string; label: string; amount: string }[] };
    const premium = await prisma.plan.findUniqueOrThrow({ where: { code: 'premium' } });
    const version = await prisma.planVersion.findFirstOrThrow({ where: { planId: premium.id, supersededAt: null }, orderBy: { version: 'desc' } });
    const today = formatLocalDate(localDateOf(new Date(), DEFAULT_TIMEZONE));
    const promo = await prisma.planDiscount.create({
      data: {
        planVersionId: version.id,
        kind: 'PERCENT',
        value: 25,
        label: 'Lanzamiento e2e',
        startsOn: new Date(`${today}T00:00:00Z`),
        endsOn: new Date(Date.now() + 5 * DAY),
      },
    });
    try {
      const codes = await Promise.all(
        ['A', 'B'].map((s, i) =>
          prisma.discountCode.create({ data: { code: `CUP${s}${run}`.toUpperCase(), type: 'DISCOUNT', kind: 'PERCENT', value: 10 + i * 5 } }),
        ),
      );
      const shop = await store('cupones');
      for (const c of codes) await shop.a.post('/subscription/discounts/redeem').send({ code: c.code }).expect(200);
      expect((await shop.a.post('/subscription/discounts/redeem').send({ code: codes[0]!.code }).expect(400)).body.message).toMatch(/Ya usaste/);

      const options = async () => ((await shop.a.get('/subscription/discounts/options').expect(200)).body as Options[]).find((o) => o.planCode === 'premium')!;
      const first = await options();
      expect(first.options.map((o) => o.label)).toEqual(expect.arrayContaining(['Lanzamiento e2e', `Código ${codes[0]!.code}`, `Código ${codes[1]!.code}`]));
      expect(first.best).toBe(`promo:${promo.id}`);
      const couponA = first.options.find((o) => o.label === `Código ${codes[0]!.code}`)!;
      const picked = (await shop.a.post('/subscription/payment-requests').send({ planCode: 'premium', method: 'QR', discount: couponA.key }).expect(201)).body;
      expect(picked).toMatchObject({ discountKey: couponA.key, amountExpected: couponA.amount, discountLabel: `Código ${codes[0]!.code}` });
      expect((await options()).options.some((o) => o.key === `promo:${promo.id}`)).toBe(true);
      const plain = (await shop.a.post('/subscription/payment-requests').send({ planCode: 'premium', method: 'QR', discount: 'none' }).expect(201)).body;
      expect(plain).toMatchObject({ discountKey: 'none', amountExpected: first.listAmount, listAmount: null });

      const paid = await payment(shop.a, 'premium');
      await admin.a.post(`/admin/payments/${paid.id}/approve`).send({ amountVerified: true }).expect(200);
      expect((await options()).options.some((o) => o.key === `promo:${promo.id}`)).toBe(false);
      expect(
        (
          await shop.a
            .post('/subscription/payment-requests')
            .send({ planCode: 'premium', method: 'QR', discount: `promo:${promo.id}` })
            .expect(400)
        ).body.code,
      ).toBe('DISCOUNT_NOT_AVAILABLE');
    } finally {
      await prisma.planDiscount.update({ where: { id: promo.id }, data: { canceledAt: new Date() } });
    }
  });

  it('applies scheduled discounts, discount codes and referrals: the largest wins and the referrer earns days', async () => {
    const basico = await prisma.plan.findUniqueOrThrow({ where: { code: 'basico' } });
    const pro = await prisma.plan.findUniqueOrThrow({ where: { code: 'pro' } });
    const current = await prisma.planVersion.findFirstOrThrow({ where: { planId: basico.id }, orderBy: { version: 'desc' } });
    const today = formatLocalDate(localDateOf(new Date(), DEFAULT_TIMEZONE));
    const later = formatLocalDate(localDateOf(new Date(Date.now() + 10 * DAY), DEFAULT_TIMEZONE));
    const support = await staff('descsoporte', 'SUPPORT');
    const promo = { kind: 'PERCENT', value: 20, label: 'Promo e2e', startsOn: today, endsOn: later };
    await support.a.post(`/admin/plans/${basico.id}/versions/${current.id}/discounts`).send(promo).expect(403);
    expect(
      (
        await admin.a
          .post(`/admin/plans/${basico.id}/versions/${current.id}/discounts`)
          .send({ ...promo, value: 100 })
          .expect(400)
      ).body.message,
    ).toMatch(/99/);
    const scheduled = (await admin.a.post(`/admin/plans/${basico.id}/versions/${current.id}/discounts`).send(promo).expect(201)).body as { id: string };
    const code = `E2E${run}`.toUpperCase().slice(0, 30);
    try {
      const plans = (await agent().get('/plans').expect(200)).body as { code: string; promo: { priceCents: number; label: string } | null }[];
      expect(plans.find((p) => p.code === 'basico')?.promo).toMatchObject({
        priceCents: basico.priceCents - Math.round(basico.priceCents * 0.2),
        label: 'Promo e2e',
      });

      await admin.a
        .post('/admin/discount-codes')
        .send({ code: code.toLowerCase(), kind: 'AMOUNT', value: 1500, maxPayments: 2, maxRedemptions: 1 })
        .expect(201);
      expect((await admin.a.post('/admin/discount-codes').send({ code, kind: 'AMOUNT', value: 1500 }).expect(409)).body.code).toBe('DISCOUNT_CODE_TAKEN');
      const shopA = await store('descuento');
      const shopB = await store('sincupo');
      await shopA.a.post('/subscription/discounts/redeem').send({ code: code.toLowerCase() }).expect(200);
      expect((await shopA.a.post('/subscription/discounts/redeem').send({ code }).expect(400)).body.message).toMatch(/Ya usaste/);
      expect((await shopB.a.post('/subscription/discounts/redeem').send({ code }).expect(400)).body.message).toMatch(/límite/);
      expect((await shopB.a.post('/subscription/discounts/redeem').send({ code: 'NOEXISTE' }).expect(400)).body.code).toBe('DISCOUNT_CODE_INVALID');

      const best = Math.max(Math.round(basico.priceCents * 0.2), Math.min(1500, basico.priceCents - 100));
      const paid = await payment(shopA.a, 'basico');
      const detail = (await shopA.a.get(`/subscription/payment-requests/${paid.id}`).expect(200)).body;
      expect(detail).toMatchObject({ amountExpected: ((basico.priceCents - best) / 100).toFixed(2), listAmount: (basico.priceCents / 100).toFixed(2) });
      await prisma.planVersion.update({ where: { id: current.id }, data: { paymentQrKey: 'platform/payments/qr-version-e2e' } });
      expect((await shopA.a.get(`/subscription/payment-info?request=${paid.id}`).expect(200)).body.qrImageUrl ?? '').not.toContain('qr-version-e2e');
      await prisma.planVersion.update({ where: { id: current.id }, data: { paymentQrKey: null } });
      await admin.a.post(`/admin/payments/${paid.id}/approve`).send({ amountVerified: true }).expect(200);
      const period = await prisma.subscriptionPeriod.findUniqueOrThrow({ where: { paymentRequestId: paid.id } });
      expect(period.amount.toFixed(2)).toBe(detail.amountExpected);
      if (best === 1500)
        expect(await prisma.tenantDiscount.findFirstOrThrow({ where: { tenantId: shopA.tenantId } })).toMatchObject({ paymentsLeft: 1, usedPayments: 1 });

      await admin.a
        .patch('/admin/settings')
        .send({ referralEnabled: true, referralDiscountKind: 'PERCENT', referralDiscountValue: 50, referralPayments: 1, referralRewardDays: 30 })
        .expect(200);
      const mine = (await shopA.a.get('/subscription/discounts').expect(200)).body;
      expect(mine).toMatchObject({ canUseReferral: false, referral: { discount: '50 %', rewardDays: 30, invited: 0 } });
      const referralCode = mine.referral.code as string;
      expect((await shopA.a.post('/subscription/discounts/redeem').send({ code: referralCode }).expect(400)).body.message).toMatch(/propio/);
      const shopC = await store('invitada');
      await shopC.a.post('/subscription/discounts/redeem').send({ code: referralCode.toLowerCase() }).expect(200);
      expect((await shopC.a.post('/subscription/discounts/redeem').send({ code: referralCode }).expect(400)).body.message).toMatch(/invitación/);
      const before = (await prisma.subscription.findUniqueOrThrow({ where: { tenantId: shopA.tenantId } })).currentPeriodEnd;
      const invitedPayment = await payment(shopC.a, 'pro');
      expect(invitedPayment.amountExpected).toBe((Math.round(pro.priceCents / 2) / 100).toFixed(2));
      await admin.a.post(`/admin/payments/${invitedPayment.id}/approve`).send({ amountVerified: true }).expect(200);
      const after = (await prisma.subscription.findUniqueOrThrow({ where: { tenantId: shopA.tenantId } })).currentPeriodEnd;
      expect(after.getTime() - before.getTime()).toBe(30 * DAY);
      expect(await prisma.notification.count({ where: { tenantId: shopA.tenantId, type: 'REFERRAL_REWARDED' } })).toBe(1);
      expect((await shopA.a.get('/subscription/discounts').expect(200)).body.referral).toMatchObject({ invited: 1, rewarded: 1 });
      expect((await admin.a.get('/admin/referrals').expect(200)).body[0]).toMatchObject({ referrerRewardDays: 30, referrer: { id: shopA.tenantId } });
      const listed = (await admin.a.get('/admin/discount-codes').expect(200)).body as { code: string; redemptions: number }[];
      expect(listed.find((c) => c.code === code)).toMatchObject({ redemptions: 1 });
    } finally {
      await admin.a.post(`/admin/plan-discounts/${scheduled.id}/cancel`).expect(201);
      await admin.a.patch('/admin/settings').send({ referralEnabled: false }).expect(200);
    }
    const plans = (await agent().get('/plans').expect(200)).body as { code: string; promo: unknown }[];
    expect(plans.find((p) => p.code === 'basico')?.promo).toBeNull();
  });
});
