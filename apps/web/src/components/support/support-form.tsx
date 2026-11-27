"use client";

import { useActionState } from "react";
import { FormMessage, SubmitButton, TextAreaField, TextField } from "@modaflow/ui/components/form";
import { sendSupportAction } from "@/actions/contact";
import type { FormState } from "@/types";

export function SupportForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(sendSupportAction, {});
  const v = state.ok ? {} : (state.values ?? {});
  return (
    <form key={state.ok ? "sent" : "draft"} action={action} className="grid gap-4">
      <FormMessage state={state} />
      <TextField label="Asunto" name="subject" required maxLength={120} placeholder="Ej.: No puedo cobrar con QR" defaultValue={v.subject} state={state} />
      <TextAreaField
        label="¿En qué te ayudamos?"
        name="message"
        required
        rows={5}
        maxLength={2000}
        placeholder="Cuéntanos qué pasó y en qué pantalla."
        defaultValue={v.message}
        state={state}
      />
      <SubmitButton pending={pending} pendingText="Enviando…" className="w-full sm:w-auto sm:justify-self-start">
        Enviar a atención al cliente
      </SubmitButton>
    </form>
  );
}
