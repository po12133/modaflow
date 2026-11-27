import { z } from "zod";

export const supportSchema = z.object({
  subject: z.string().trim().min(3, { error: "Escribe un asunto de 3 a 120 caracteres." }).max(120, { error: "Escribe un asunto de 3 a 120 caracteres." }),
  message: z.string().trim().min(10, { error: "Escribe tu mensaje (mínimo 10 caracteres)." }).max(2000, { error: "El mensaje admite hasta 2000 caracteres." }),
});

export const contactSchema = supportSchema.extend({
  name: z.string().trim().min(2, { error: "Escribe tu nombre." }).max(80),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254)
    .pipe(z.email({ error: "Ingresa un correo válido." })),
  phone: z
    .string()
    .trim()
    .max(30)
    .transform((v) => v || null),
  website: z.string().max(200).optional(),
});

/** WhatsApp link for a number stored with its country code (+59170000000). */
export function whatsappLink(phone: string): string {
  return `https://wa.me/${phone.replace(/\D/g, "")}`;
}
