import type { NotificationType } from '../generated/prisma/enums.js';

export type EmailGroup = 'ACCOUNT' | 'SUBSCRIPTION' | 'TEAM';

export interface EmailKindInfo {
  kind: string;
  label: string;
  group: EmailGroup;
  required: boolean;
  secret: boolean;
}

const kind = (k: string, label: string, group: EmailGroup, opts: Partial<Pick<EmailKindInfo, 'required' | 'secret'>> = {}): EmailKindInfo => ({
  kind: k,
  label,
  group,
  required: opts.required ?? false,
  secret: opts.secret ?? false,
});

export const EMAIL_KINDS: EmailKindInfo[] = [
  kind('VERIFICATION', 'Código de verificación', 'ACCOUNT', { required: true, secret: true }),
  kind('PASSWORD_RESET', 'Recuperar contraseña', 'ACCOUNT', { required: true, secret: true }),
  kind('WELCOME', 'Bienvenida', 'ACCOUNT'),
  kind('PASSWORD_CHANGED', 'Contraseña cambiada', 'ACCOUNT'),
  kind('TRIAL_ENDING', 'Prueba por terminar', 'SUBSCRIPTION'),
  kind('TRIAL_EXPIRED', 'Prueba terminada', 'SUBSCRIPTION'),
  kind('PAYMENT_SUBMITTED', 'Comprobante recibido', 'SUBSCRIPTION'),
  kind('PAYMENT_APPROVED', 'Pago aprobado', 'SUBSCRIPTION'),
  kind('PAYMENT_REJECTED', 'Pago no aprobado', 'SUBSCRIPTION'),
  kind('SUBSCRIPTION_ACTIVATED', 'Suscripción activada', 'SUBSCRIPTION'),
  kind('SUBSCRIPTION_ENDING', 'Suscripción por vencer', 'SUBSCRIPTION'),
  kind('SUBSCRIPTION_EXPIRED', 'Suscripción vencida', 'SUBSCRIPTION'),
  kind('PRICE_CHANGE_SCHEDULED', 'Cambio de precio programado', 'SUBSCRIPTION'),
  kind('PRICE_CHANGE_REMINDER', 'Recordatorio de cambio de precio', 'SUBSCRIPTION'),
  kind('REFERRAL_REWARDED', 'Recompensa por invitar a otra tienda', 'SUBSCRIPTION'),
  kind('CODE_APPLIED', 'Código de tiempo gratis aplicado', 'SUBSCRIPTION'),
  kind('ADMIN_PAYMENT_SUBMITTED', 'Nuevo comprobante (aviso al equipo)', 'TEAM'),
  kind('ADMIN_CONTACT_MESSAGE', 'Nuevo mensaje de contacto (aviso al equipo)', 'TEAM'),
];

const BY_KIND = new Map(EMAIL_KINDS.map((k) => [k.kind, k]));

export const emailKind = (k: string): EmailKindInfo | undefined => BY_KIND.get(k);

export const notificationKind = (type: NotificationType, audience: 'TENANT' | 'ADMIN'): string => (audience === 'ADMIN' ? `ADMIN_${type}` : type);

export function isDisabled(k: string, disabled: readonly string[]): boolean {
  const info = BY_KIND.get(k);
  return !!info && !info.required && disabled.includes(k);
}
