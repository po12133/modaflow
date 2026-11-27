"use client";

import { useActionState } from "react";
import { FormMessage, SubmitButton, TextAreaField, TextField } from "@modaflow/ui/components/form";
import { sendContactAction } from "@/actions/contact";
import type { FormState } from "@/types";

export function ContactForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(sendContactAction, {});
  if (state.ok) {
    return (
      <p role="status" className="rounded-2xl bg-success/10 p-6 text-center font-semibold text-success-foreground">
        {state.message}
      </p>
    );
  }
  const v = state.values ?? {};
  return (
    <form action={action} className="relative grid gap-4">
      <FormMessage state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Nombre" name="name" autoComplete="name" required maxLength={80} defaultValue={v.name} state={state} />
        <TextField label="Correo electrónico" name="email" type="email" autoComplete="email" required maxLength={254} defaultValue={v.email} state={state} />
      </div>
      <TextField label="Teléfono o WhatsApp" name="phone" type="tel" autoComplete="tel" optional maxLength={30} defaultValue={v.phone} state={state} />
      <TextField label="Asunto" name="subject" required maxLength={120} defaultValue={v.subject} state={state} />
      <TextAreaField label="Mensaje" name="message" required rows={5} maxLength={2000} defaultValue={v.message} state={state} />
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>
          No llenar
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <SubmitButton pending={pending} pendingText="Enviando…" className="w-full sm:w-auto sm:justify-self-start">
        Enviar mensaje
      </SubmitButton>
    </form>
  );
}
