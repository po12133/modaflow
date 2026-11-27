import { HttpStatus, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EnvironmentVariables } from '../config/env.validation.js';
import { verificationEmail, welcomeEmail } from '../mail/account-emails.js';
import { AppError } from '../common/app-error.js';
import { MailService } from '../mail/mail.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { checkCode, CODE_TTL_MINUTES, generateCode, hashCode, MAX_CODE_ATTEMPTS, resendWaitSeconds } from './verification-code.js';

@Injectable()
export class EmailVerificationService {
  private readonly logger = new Logger(EmailVerificationService.name);
  private readonly webAppUrl: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
    config: ConfigService<EnvironmentVariables, true>,
  ) {
    this.webAppUrl = config.get('WEB_APP_URL', { infer: true });
  }

  async status(userId: string): Promise<{ email: string; verified: boolean; resendInSeconds: number }> {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { email: true, emailVerifiedAt: true, emailVerification: { select: { sentAt: true } } },
    });
    return { email: user.email, verified: user.emailVerifiedAt !== null, resendInSeconds: resendWaitSeconds(user.emailVerification, new Date()) };
  }

  async send(userId: string): Promise<void> {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { id: true, name: true, email: true, emailVerifiedAt: true, emailVerification: { select: { sentAt: true } } },
    });
    if (user.emailVerifiedAt) return;
    const now = new Date();
    const wait = resendWaitSeconds(user.emailVerification, now);
    if (wait > 0) {
      throw new AppError(HttpStatus.TOO_MANY_REQUESTS, 'VERIFICATION_COOLDOWN', `Espera ${wait} segundos para pedir otro código.`, { retryAfterSeconds: wait });
    }
    const code = generateCode();
    const data = { codeHash: hashCode(user.id, code), attempts: 0, sentAt: now, expiresAt: new Date(now.getTime() + CODE_TTL_MINUTES * 60_000) };
    await this.prisma.emailVerificationCode.upsert({ where: { userId: user.id }, create: { userId: user.id, ...data }, update: data });
    const status = await this.mail.deliver(verificationEmail({ userId: user.id, email: user.email, name: user.name }, code, CODE_TTL_MINUTES));
    if (status === 'FAILED')
      throw new AppError(HttpStatus.SERVICE_UNAVAILABLE, 'EMAIL_DELIVERY_FAILED', 'No pudimos enviar el correo. Intenta de nuevo en unos minutos.');
  }

  async sendQuietly(userId: string): Promise<void> {
    try {
      await this.send(userId);
    } catch (error) {
      this.logger.error(`Verification code for user ${userId} could not be sent: ${String(error)}`);
    }
  }

  async verify(userId: string, code: string): Promise<void> {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { id: true, email: true, name: true, emailVerifiedAt: true } });
    if (user.emailVerifiedAt) return;
    const now = new Date();
    const row = await this.prisma.emailVerificationCode.findUnique({ where: { userId } });
    const result = checkCode(row, userId, code, now);
    if (result === 'EXPIRED') {
      throw new AppError(HttpStatus.BAD_REQUEST, 'INVALID_VERIFICATION_CODE', 'El código venció o superó los intentos permitidos. Pide uno nuevo.');
    }
    if (result === 'WRONG') {
      const updated = await this.prisma.emailVerificationCode.update({ where: { userId }, data: { attempts: { increment: 1 } }, select: { attempts: true } });
      const left = Math.max(0, MAX_CODE_ATTEMPTS - updated.attempts);
      throw new AppError(
        HttpStatus.BAD_REQUEST,
        'INVALID_VERIFICATION_CODE',
        left > 0 ? `Código incorrecto. Te quedan ${left} intentos.` : 'Código incorrecto. Pide un código nuevo.',
      );
    }
    await this.prisma.$transaction([
      this.prisma.user.update({ where: { id: userId }, data: { emailVerifiedAt: now } }),
      this.prisma.emailVerificationCode.delete({ where: { userId } }),
    ]);
    await this.mail.deliver(welcomeEmail({ userId: user.id, email: user.email, name: user.name }, this.webAppUrl));
  }
}
