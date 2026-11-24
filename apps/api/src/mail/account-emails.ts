import type { OutgoingEmail } from './mail.service.js';

export interface Recipient {
  userId: string;
  email: string;
  name: string;
}

const to = (r: Recipient) => ({ recipients: [r.email], userId: r.userId });

export const verificationEmail = (r: Recipient, code: string, minutes: number): OutgoingEmail => ({
  ...to(r),
  kind: 'VERIFICATION',
  subject: `${code} es tu código de ModaFlow`,
  text: `Hola ${r.name}:\n\nTu código para verificar tu correo es: ${code}\n\nVence en ${minutes} minutos. Si no creaste una cuenta en ModaFlow, ignora este correo.`,
});

export const passwordResetEmail = (r: Recipient, url: string): OutgoingEmail => ({
  ...to(r),
  kind: 'PASSWORD_RESET',
  subject: 'Recupera tu contraseña de ModaFlow',
  text: `Hola ${r.name}:\n\nPara elegir una contraseña nueva abre este enlace (vence en 60 minutos):\n${url}\n\nSi no lo pediste, ignora este correo.`,
});

export const welcomeEmail = (r: Recipient, webUrl: string): OutgoingEmail => ({
  ...to(r),
  kind: 'WELCOME',
  subject: 'Bienvenido a ModaFlow',
  text: `Hola ${r.name}:\n\nTu cuenta de ModaFlow está lista. Configura tu tienda y empieza tu prueba gratuita:\n${webUrl}/dashboard\n\nSi tienes dudas, responde a este correo.`,
});

export function passwordChangedEmail(r: Recipient, webUrl: string, when: Date): OutgoingEmail {
  const date = when.toLocaleString('es-BO', { timeZone: 'America/La_Paz', dateStyle: 'long', timeStyle: 'short' });
  return {
    ...to(r),
    kind: 'PASSWORD_CHANGED',
    subject: 'Tu contraseña de ModaFlow cambió',
    text: `Hola ${r.name}:\n\nLa contraseña de tu cuenta se cambió el ${date}. Por seguridad cerramos tus otras sesiones.\n\nSi no fuiste tú, recupera el acceso aquí: ${webUrl}/recuperar-contrasena`,
  };
}
