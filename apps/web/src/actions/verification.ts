"use server";

import { redirect } from "next/navigation";
import { apiFailure, zodFailure } from "@modaflow/ui/lib/action-errors";
import { api } from "@/lib/api";
import { homeFor } from "@/lib/dal";
import type { FormState, Me } from "@/lib/types";
import { formValues, verifyCodeSchema } from "@/lib/validation";

export async function verifyEmailAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData);
  const parsed = verifyCodeSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return zodFailure(parsed.error, values);
  try {
    await api("/auth/email/verify", { method: "POST", body: parsed.data });
  } catch (error) {
    return apiFailure(error, values, { INVALID_VERIFICATION_CODE: "code" });
  }
  redirect(homeFor(await api<Me>("/auth/me")));
}

export async function resendCodeAction(_prev: FormState): Promise<FormState> {
  try {
    await api("/auth/email/resend", { method: "POST" });
    return { ok: true, message: "Te enviamos un código nuevo. Revisa también la carpeta de spam." };
  } catch (error) {
    return apiFailure(error, {});
  }
}
