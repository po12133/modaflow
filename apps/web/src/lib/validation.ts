import { z } from "zod";
import { composePhone } from "@/lib/phone";

/**
 * Frontend validation (mirrors the API rules in apps/api). Used by Server
 * Actions before calling the API; the API validates again on its side.
 */

const email = z
  .string()
  .trim()
  .toLowerCase()
  .max(254)
  .pipe(z.email({ error: "Ingresa un correo válido." }));

export const PASSWORD_HINT = "Mínimo 8 caracteres, con al menos una letra y un número.";

const password = z
  .string()
  .min(8, { error: "La contraseña debe tener al menos 8 caracteres." })
  .max(128, { error: "La contraseña no puede superar 128 caracteres." })
  .regex(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/, { error: "La contraseña debe incluir al menos una letra." })
  .regex(/\d/, { error: "La contraseña debe incluir al menos un número." });

const personName = z
  .string()
  .trim()
  .min(2, { error: "Ingresa tu nombre o el de tu tienda (mínimo 2 caracteres)." })
  .max(120, { error: "El nombre no puede superar 120 caracteres." });

export const verifyCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, { error: "El código tiene 6 dígitos." }),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, { error: "Ingresa tu contraseña." }).max(128),
});

export const registerSchema = z.object({ name: personName, email, password });

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z
  .object({ token: z.string().min(20, { error: "El enlace no es válido." }), password, confirmPassword: z.string() })
  .refine((d) => d.password === d.confirmPassword, {
    error: "Las contraseñas no coinciden.",
    path: ["confirmPassword"],
  });

export const profileSchema = z.object({ name: personName });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, { error: "Ingresa tu contraseña actual." }),
    newPassword: password,
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    error: "Las contraseñas no coinciden.",
    path: ["confirmPassword"],
  });

const optionalText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, { error: `${label} no puede superar ${max} caracteres.` })
    .transform((v) => (v === "" ? null : v));

const WHATSAPP_ERROR = "Ingresa un WhatsApp válido, por ejemplo 71234567.";

export const storeSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, { error: "El nombre comercial debe tener entre 2 y 80 caracteres." })
      .max(80, { error: "El nombre comercial debe tener entre 2 y 80 caracteres." }),
    description: optionalText(280, "La descripción"),
    whatsappCountry: z.string().optional(),
    whatsapp: z.string(),
    city: z
      .string()
      .trim()
      .max(80, { error: "La ciudad no puede superar 80 caracteres." })
      .refine((v) => v === "" || v.length >= 2, { error: "La ciudad debe tener al menos 2 caracteres." })
      .transform((v) => (v === "" ? null : v)),
    address: optionalText(200, "La dirección"),
    locationUrl: z
      .string()
      .trim()
      .max(500, { error: "El enlace de ubicación no puede superar 500 caracteres." })
      .transform((v) => (v && !/^https?:\/\//i.test(v) ? `https://${v}` : v))
      .refine((v) => v === "" || URL.canParse(v), { error: "Pega un enlace de ubicación válido, por ejemplo de Google Maps." })
      .transform((v) => (v === "" ? null : v))
      .optional(),
    primaryColor: z
      .string()
      .trim()
      .optional()
      .refine((v) => !v || /^#[0-9A-Fa-f]{6}$/.test(v), { error: "Elige un color válido." })
      .transform((v) => (v ? v.toUpperCase() : undefined)),
    secondaryColor: z
      .string()
      .trim()
      .optional()
      .refine((v) => !v || /^#[0-9A-Fa-f]{6}$/.test(v), { error: "Elige un color válido." })
      .transform((v) => (v ? v.toUpperCase() : undefined)),
  })
  .transform(({ whatsappCountry, whatsapp, ...rest }, ctx) => {
    const normalized = composePhone(whatsappCountry, whatsapp);
    if (!normalized) {
      ctx.addIssue({ code: "custom", path: ["whatsapp"], message: WHATSAPP_ERROR });
      return z.NEVER;
    }
    return { ...rest, whatsapp: normalized };
  });

export type StoreInput = z.infer<typeof storeSchema>;

/** Plain object of the string fields of a form (to re-populate inputs after an error). */
export function formValues(formData: FormData, omit: string[] = []): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string" && !omit.includes(key) && !key.startsWith("$ACTION")) values[key] = value;
  }
  return values;
}

/** Time zones accepted by the API for business days in reports. */
export { STORE_TIMEZONES } from "@modaflow/ui/config/timezones";
