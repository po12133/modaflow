import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer, { type Transporter } from 'nodemailer';
import { EnvironmentVariables } from '../config/env.validation.js';
import type { EmailLogStatus } from '../generated/prisma/enums.js';
import type { EmailConfig } from '../integrations/integration-config.js';
import { IntegrationConfigService } from '../integrations/integration-config.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { emailKind, isDisabled } from './email-kinds.js';

export function smtpTransport(cfg: EmailConfig): Transporter {
  return nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    ...(cfg.user ? { auth: { user: cfg.user, pass: cfg.password ?? '' } } : {}),
    connectionTimeout: 15_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
}

export const fromHeader = (cfg: EmailConfig) => ({ name: cfg.fromName, address: cfg.fromEmail });

export interface OutgoingEmail {
  kind: string;
  recipients: string[];
  subject: string;
  text: string;
  userId?: string | null;
  tenantId?: string | null;
  notificationId?: string | null;
  resendOfId?: string | null;
  staffId?: string | null;
  ignoreDisabled?: boolean;
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly isProduction: boolean;
  private cached: { key: string; transport: Transporter } | null = null;

  constructor(
    private readonly integrations: IntegrationConfigService,
    private readonly prisma: PrismaService,
    config: ConfigService<EnvironmentVariables, true>,
  ) {
    this.isProduction = config.get('NODE_ENV', { infer: true }) === 'production';
  }

  isConfigured(): boolean {
    return this.integrations.snapshot().email !== null;
  }

  async deliver(email: OutgoingEmail): Promise<EmailLogStatus> {
    if (email.recipients.length === 0) return 'SKIPPED';
    const { status, error } = await this.attempt(email);
    if (status === 'SKIPPED' && emailKind(email.kind)?.secret) {
      if (this.isProduction) this.logger.warn(`Email delivery not configured; ${email.kind} email was not sent.`);
      else this.logger.warn(`[DEV] Email delivery not configured. ${email.kind} for ${email.recipients.join(', ')}:\n${email.text}`);
    }
    await this.log(email, status, error);
    return status;
  }

  private async attempt(email: OutgoingEmail): Promise<{ status: EmailLogStatus; error?: string }> {
    const settings = await this.prisma.platformSettings.findUnique({ where: { id: 1 }, select: { disabledEmailKinds: true } });
    if (!email.ignoreDisabled && isDisabled(email.kind, settings?.disabledEmailKinds ?? [])) return { status: 'DISABLED' };
    const cfg = (await this.integrations.fresh()).email;
    if (!cfg) return { status: 'SKIPPED' };
    try {
      await this.transport(cfg).sendMail({ from: fromHeader(cfg), to: fromHeader(cfg), bcc: email.recipients, subject: email.subject, text: email.text });
      return { status: 'SENT' };
    } catch (error) {
      this.logger.warn(`Email ${email.kind} failed: ${String(error)}`);
      return { status: 'FAILED', error: String(error).slice(0, 500) };
    }
  }

  private async log(email: OutgoingEmail, status: EmailLogStatus, error?: string): Promise<void> {
    try {
      await this.prisma.emailLog.create({
        data: {
          kind: email.kind,
          recipients: email.recipients,
          userId: email.userId ?? null,
          tenantId: email.tenantId ?? null,
          notificationId: email.notificationId ?? null,
          subject: email.subject.slice(0, 300),
          body: emailKind(email.kind)?.secret ? null : email.text,
          status,
          error: error ?? null,
          resendOfId: email.resendOfId ?? null,
          staffId: email.staffId ?? null,
        },
      });
    } catch (e) {
      this.logger.error(`Email log could not be saved: ${String(e)}`);
    }
  }

  private transport(cfg: EmailConfig): Transporter {
    const key = JSON.stringify(cfg);
    if (this.cached?.key !== key) {
      this.cached?.transport.close();
      this.cached = { key, transport: smtpTransport(cfg) };
    }
    return this.cached.transport;
  }
}
