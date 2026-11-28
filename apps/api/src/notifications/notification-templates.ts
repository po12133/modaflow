import type { NotificationType } from '../generated/prisma/enums.js';

export interface TemplateData {
  tenantName?: string;
  planName?: string;
  amount?: string;
  newAmount?: string;
  date?: string;
  days?: number;
  reason?: string;
  requestId?: string;
  replaced?: boolean;
  canceled?: boolean;
  code?: string;
  gift?: string;
  subject?: string;
  sender?: string;
  origin?: string;
}

interface Rendered {
  title: string;
  body: string;
  link: string | null;
}

const bs = (amount?: string) => (amount ? `Bs ${Number(amount).toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '');

export function notificationTemplate(type: NotificationType, audience: 'TENANT' | 'ADMIN', d: TemplateData): Rendered {
  if (audience === 'ADMIN' && type === 'CONTACT_MESSAGE') {
    return {
      title: `Nuevo mensaje: ${d.subject ?? ''}`.trim(),
      body: `${d.sender ?? 'Alguien'} escribió desde ${d.origin ?? 'el sitio web'}. Revísalo en Mensajes.`,
      link: '/admin/mensajes',
    };
  }
  if (audience === 'ADMIN' && d.canceled) {
    return {
      title: `Pago en revisión cancelado por ${d.tenantName ?? 'un negocio'}`,
      body: `${d.tenantName ?? 'Un negocio'} canceló su pago de ${bs(d.amount)} para el plan ${d.planName ?? ''} antes de que lo revisáramos.`,
      link: d.requestId ? `/admin/pagos/${d.requestId}` : '/admin/pagos',
    };
  }
  if (audience === 'ADMIN') {
    return {
      title: `${d.replaced ? 'Comprobante actualizado' : 'Nuevo comprobante'} de ${d.tenantName ?? 'un negocio'}`,
      body: `${d.tenantName ?? 'Un negocio'} ${d.replaced ? 'cambió el' : 'envió un'} comprobante por ${bs(d.amount)} para el plan ${d.planName ?? ''}. Revísalo en Pagos.`,
      link: d.requestId ? `/admin/pagos/${d.requestId}` : '/admin/pagos',
    };
  }
  const subscription = '/dashboard/suscripcion';
  switch (type) {
    case 'TRIAL_ENDING':
      return {
        title: 'Tu prueba gratuita está por terminar',
        body: `Tu prueba termina el ${d.date}. Elige un plan para seguir vendiendo sin interrupciones.`,
        link: subscription,
      };
    case 'TRIAL_EXPIRED':
      return {
        title: 'Tu prueba gratuita terminó',
        body: 'Tus datos siguen guardados. Elige un plan para volver a registrar ventas y publicar tu catálogo.',
        link: subscription,
      };
    case 'PAYMENT_SUBMITTED':
      return {
        title: 'Recibimos tu comprobante',
        body: `Revisaremos tu pago de ${bs(d.amount)} para el plan ${d.planName}. Te avisaremos al aprobarlo.`,
        link: subscription,
      };
    case 'PAYMENT_APPROVED':
      return {
        title: 'Pago aprobado',
        body: `Aprobamos tu pago de ${bs(d.amount)}. Tu plan ${d.planName} está activo hasta el ${d.date}.`,
        link: subscription,
      };
    case 'PAYMENT_REJECTED':
      return { title: 'Pago no aprobado', body: `No pudimos aprobar tu pago para el plan ${d.planName}. Motivo: ${d.reason}`, link: subscription };
    case 'SUBSCRIPTION_ACTIVATED':
      return { title: 'Suscripción activada', body: `Tu plan ${d.planName} está activo hasta el ${d.date}.`, link: subscription };
    case 'SUBSCRIPTION_ENDING':
      return { title: 'Tu suscripción vence pronto', body: `Tu plan ${d.planName} vence el ${d.date}. Renueva para no perder el acceso.`, link: subscription };
    case 'PRICE_CHANGE_SCHEDULED':
      return {
        title: 'Cambio en el precio de tu plan',
        body: `Tu plan ${d.planName} mantiene su precio de ${bs(d.amount)} hasta el ${d.date}. Las renovaciones después de esa fecha serán de ${bs(d.newAmount)}.`,
        link: subscription,
      };
    case 'PRICE_CHANGE_REMINDER':
      return {
        title: 'Tu precio actual termina pronto',
        body: `El ${d.date} termina tu precio de ${bs(d.amount)} del plan ${d.planName}. Si renuevas hasta esa fecha lo conservas; después será de ${bs(d.newAmount)}.`,
        link: subscription,
      };
    case 'CODE_APPLIED':
      return d.reason
        ? { title: `No pudimos aplicar el código ${d.code ?? ''}`.trim(), body: d.reason, link: subscription }
        : {
            title: 'Código aplicado',
            body: `Canjeaste ${d.code ?? 'tu código'}: ${d.gift ?? ''}. Tu plan ${d.planName} vence el ${d.date}.`,
            link: subscription,
          };
    case 'CONTACT_MESSAGE':
      return { title: 'Recibimos tu mensaje', body: 'Te responderemos pronto por correo.', link: '/dashboard/soporte' };
    case 'REFERRAL_REWARDED':
      return {
        title: 'Ganaste días gratis',
        body: `${d.tenantName ?? 'Una tienda'} pagó su plan con tu código de invitación: sumamos ${d.days} días a tu plan ${d.planName}, ahora vence el ${d.date}.`,
        link: subscription,
      };
    case 'SUBSCRIPTION_EXPIRED':
      return {
        title: 'Tu suscripción venció',
        body: `Tu plan ${d.planName} venció. Tus datos siguen guardados; renueva para volver a operar.`,
        link: subscription,
      };
  }
}
