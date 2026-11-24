import { HttpStatus, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppError } from '../common/app-error.js';
import { EnvironmentVariables } from '../config/env.validation.js';
import { Prisma } from '../generated/prisma/client.js';
import { welcomeEmail } from '../mail/account-emails.js';
import { MailService } from '../mail/mail.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { exchangeCode, type GoogleClient, type GoogleIdentity, type GoogleStart, googleAuthUrl, parseIdToken } from './google-oauth.js';
import { type SessionMeta, SessionService } from './session.service.js';
import { USER_SELECT, userView } from './user-view.js';

export const GOOGLE_CALLBACK_PATH = '/auth/google/callback';

const failed = (message = 'No pudimos iniciar sesión con Google. Intenta de nuevo.') =>
  new AppError(HttpStatus.BAD_REQUEST, 'GOOGLE_AUTH_FAILED', message);

@Injectable()
export class GoogleAuthService {
  private readonly logger = new Logger(GoogleAuthService.name);
  private readonly client: GoogleClient | null;
  private readonly webAppUrl: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly sessions: SessionService,
    private readonly mail: MailService,
    config: ConfigService<EnvironmentVariables, true>,
  ) {
    this.webAppUrl = config.get('WEB_APP_URL', { infer: true });
    const clientId = config.get('GOOGLE_CLIENT_ID', { infer: true });
    const clientSecret = config.get('GOOGLE_CLIENT_SECRET', { infer: true });
    const redirectUri = `${config.get('WEB_APP_URL', { infer: true })}${GOOGLE_CALLBACK_PATH}`;
    this.client = clientId && clientSecret ? { clientId, clientSecret, redirectUri } : null;
  }

  get enabled(): boolean {
    return this.client !== null;
  }

  startUrl(start: GoogleStart): string {
    return googleAuthUrl(this.requireClient(), start);
  }

  async signIn(code: string, codeVerifier: string, nonce: string, meta: SessionMeta) {
    const client = this.requireClient();
    let identity: GoogleIdentity | null = null;
    try {
      const idToken = await exchangeCode(client, code, codeVerifier);
      identity = idToken ? parseIdToken(idToken, { clientId: client.clientId, nonce, now: new Date() }) : null;
    } catch (error) {
      this.logger.warn(`Google token exchange failed: ${String(error)}`);
    }
    if (!identity) throw failed();

    const user = await this.findOrCreate(identity);
    await this.prisma.user.update({ where: { id: user.id }, data: { failedLoginAttempts: 0, lockedUntil: null, lastLoginAt: new Date() } });
    const session = await this.sessions.startForUser(user.id, meta);
    if (user.created) await this.mail.deliver(welcomeEmail({ userId: user.id, email: user.email, name: user.name }, this.webAppUrl));
    return { user: userView(user), session, created: user.created };
  }

  private async findOrCreate(identity: GoogleIdentity) {
    const select = { ...USER_SELECT, status: true, googleSub: true } as const;
    const bySub = await this.prisma.user.findUnique({ where: { googleSub: identity.sub }, select });
    const byEmail = bySub ?? (await this.prisma.user.findUnique({ where: { email: identity.email }, select }));
    if (byEmail?.status === 'SUSPENDED') {
      throw new AppError(HttpStatus.FORBIDDEN, 'ACCOUNT_SUSPENDED', 'Tu acceso está suspendido. Escribe a soporte de ModaFlow.');
    }
    if (byEmail) {
      if (byEmail.googleSub && byEmail.googleSub !== identity.sub) throw failed('Ese correo ya está vinculado a otra cuenta de Google.');
      const unverified = byEmail.emailVerifiedAt === null;
      const linked = await this.prisma.user.update({
        where: { id: byEmail.id },
        data: { googleSub: identity.sub, ...(unverified ? { emailVerifiedAt: new Date(), passwordHash: null } : {}) },
        select: USER_SELECT,
      });
      if (unverified) await this.sessions.revokeAllForUser(byEmail.id);
      return { ...linked, created: false };
    }
    try {
      const created = await this.prisma.user.create({
        data: { name: identity.name, email: identity.email, googleSub: identity.sub, emailVerifiedAt: new Date() },
        select: USER_SELECT,
      });
      return { ...created, created: true };
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') throw failed();
      throw error;
    }
  }

  private requireClient(): GoogleClient {
    if (!this.client) throw new AppError(HttpStatus.SERVICE_UNAVAILABLE, 'GOOGLE_NOT_CONFIGURED', 'El ingreso con Google no está disponible.');
    return this.client;
  }
}
