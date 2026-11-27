"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { apiFailure, zodFailure } from "@modaflow/ui/lib/action-errors";
import { api, ApiError } from "@/lib/api";
import { contactSchema, supportSchema } from "@/lib/contact-schemas";
import { formValues } from "@/lib/validation";
import type { FormState } from "@/types";

export async function sendContactAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData, ["website"]);
  const parsed = contactSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodFailure(parsed.error, values);
  try {
    await api("/contact", { method: "POST", body: parsed.data, auth: false });
  } catch (error) {
    return apiFailure(error, values);
  }
  return { ok: true, message: "¡Gracias! Recibimos tu mensaje y te responderemos por correo pronto." };
}

export async function sendSupportAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData);
  const parsed = supportSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodFailure(parsed.error, values);
  try {
    await api("/support/messages", { method: "POST", body: parsed.data });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect("/login");
    return apiFailure(error, values);
  }
  refresh();
  return { ok: true, message: "Mensaje enviado. Te responderemos a tu correo." };
}
