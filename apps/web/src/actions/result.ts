import { redirect } from "next/navigation";
import type { z } from "zod";
import { ApiError } from "@/lib/api";

export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; message: string; code?: string; fieldErrors?: Record<string, string[]> };

export function fail(error: unknown): ActionResult<never> {
  if (error instanceof ApiError) {
    if (error.status === 401) redirect("/login");
    return {
      ok: false,
      code: error.code,
      message: error.body.errors ? "Revisa los campos marcados." : error.message || "Ocurrió un error inesperado.",
      fieldErrors: error.body.errors,
    };
  }
  throw error;
}

export function zodFail(error: z.ZodError): ActionResult<never> {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    (fieldErrors[key] ??= []).push(issue.message);
  }
  return { ok: false, message: "Revisa los campos marcados.", fieldErrors };
}
