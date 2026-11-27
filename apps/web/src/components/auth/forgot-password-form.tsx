"use client";

import { useActionState, useEffect, useState } from "react";
import { forgotPasswordAction } from "@/actions/auth";
import { FormMessage, SubmitButton, TextField } from "@modaflow/ui/components/form";
import type { FormState } from "@/lib/types";

export function ForgotPasswordForm() {
  const [attempt, setAttempt] = useState(0);
  const restart = () => setAttempt((n) => n + 1);

  useEffect(() => restart, []);

  return <ForgotPasswordAttempt key={attempt} onRestart={restart} />;
}

function ForgotPasswordAttempt({ onRestart }: { onRestart: () => void }) {
  const [state, action, pending] = useActionState<FormState, FormData>(forgotPasswordAction, {});

  if (state.ok) {
    return (
      <div className="grid gap-3">
        <FormMessage state={state} />
        <p className="text-sm text-muted-foreground">
          El enlace vence en 60 minutos. Si no llega, revisa tu carpeta de spam o vuelve a intentarlo.
        </p>
        <button type="button" onClick={onRestart} className="justify-self-start text-sm font-semibold text-primary hover:underline">
          Usar otro correo
        </button>
      </div>
    );
  }

  return (
    <form action={action} className="grid gap-4">
      <FormMessage state={state} />
      <TextField
        label="Correo electrónico"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        autoFocus
        maxLength={254}
        state={state}
      />
      <SubmitButton pending={pending} pendingText="Enviando…" className="w-full">
        Enviar enlace de recuperación
      </SubmitButton>
    </form>
  );
}
