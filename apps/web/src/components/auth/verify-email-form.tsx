"use client";

import { useActionState } from "react";
import { resendCodeAction, verifyEmailAction } from "@/actions/verification";
import { FormMessage, SubmitButton, TextField } from "@modaflow/ui/components/form";
import type { FormState } from "@/lib/types";

export function VerifyEmailForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(verifyEmailAction, {});
  const [resent, resend, resending] = useActionState<FormState>(resendCodeAction, {});

  return (
    <div className="grid gap-4">
      <form action={action} className="grid gap-4">
        <FormMessage state={state} />
        <TextField
          label="Código de verificación"
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="\d{6}"
          maxLength={6}
          autoFocus
          className="[&_input]:text-center [&_input]:text-2xl [&_input]:font-bold [&_input]:tracking-[0.5em]"
          state={state}
        />
        <SubmitButton pending={pending} pendingText="Verificando…" className="w-full">
          Verificar correo
        </SubmitButton>
      </form>
      <form action={resend} className="grid gap-2 text-center">
        <FormMessage state={resent} />
        <button type="submit" disabled={resending} className="text-sm font-semibold text-primary hover:underline disabled:opacity-60">
          {resending ? "Enviando…" : "¿No te llegó? Enviar otro código"}
        </button>
      </form>
    </div>
  );
}
