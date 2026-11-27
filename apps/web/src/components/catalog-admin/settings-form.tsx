"use client";

import { useActionState } from "react";
import { updateCatalogSettingsAction } from "@/actions/catalog";
import { Field, FormMessage, SubmitButton, TextAreaField, TextField } from "@modaflow/ui/components/form";
import type { FormState } from "@/types";
import type { CatalogSettings } from "@/types/catalog";

const select = "h-11 w-full rounded-xl border border-input bg-card px-3 text-base md:text-sm";

export function SettingsForm({ settings, disabled }: { settings: CatalogSettings; disabled: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateCatalogSettingsAction, {});
  const v = (key: keyof CatalogSettings) => state.values?.[key] ?? String(settings[key] ?? "");

  return (
    <form action={action} className="grid gap-4">
      <FormMessage state={state} />
      <fieldset disabled={disabled} className="grid gap-4 disabled:opacity-60">
        <TextField
          label="Nombre visible"
          name="name"
          defaultValue={v("name")}
          maxLength={80}
          required
          state={state}
          hint="Tu enlace cambia con el nombre. El enlace permanente y el QR siguen funcionando."
        />
        <TextAreaField label="Descripción" name="description" optional defaultValue={v("description")} maxLength={280} state={state} />
        <TextAreaField
          label="Mensaje predeterminado"
          name="welcomeMessage"
          optional
          defaultValue={v("welcomeMessage")}
          maxLength={300}
          state={state}
          hint={`Encabeza el pedido por WhatsApp. Si lo dejas vacío: "Hola, quiero consultar por estas prendas de ${settings.name}:"`}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Prendas agotadas" name="outOfStock" state={state}>
            {(a11y) => (
              <select {...a11y} name="outOfStock" defaultValue={v("outOfStock")} className={select}>
                <option value="SHOW">Mostrar como agotadas</option>
                <option value="HIDE">Ocultar automáticamente</option>
              </select>
            )}
          </Field>
          <Field label="Estado del catálogo" name="status" state={state}>
            {(a11y) => (
              <select {...a11y} name="status" defaultValue={v("status")} className={select}>
                <option value="PUBLISHED">Publicado</option>
                <option value="HIDDEN">Oculto temporalmente</option>
              </select>
            )}
          </Field>
        </div>
        <SubmitButton pending={pending} className="justify-self-start">
          Guardar cambios
        </SubmitButton>
      </fieldset>
    </form>
  );
}
