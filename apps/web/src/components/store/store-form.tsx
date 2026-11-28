"use client";

import { useActionState, useEffect, useRef, type ReactNode } from "react";
import { Field, FormMessage, SubmitButton, TextAreaField, TextField } from "@modaflow/ui/components/form";
import { StoreColors } from "@/components/store/store-colors";
import { WhatsappField } from "@/components/store/whatsapp-field";
import type { FormState, Store } from "@/types";
import { STORE_TIMEZONES } from "@/lib/validation";

type Action = (state: FormState, formData: FormData) => Promise<FormState>;

interface StoreFormProps {
  action: Action;
  store?: Pick<Store, "name" | "description" | "whatsapp" | "city" | "address" | "locationUrl" | "primaryColor" | "secondaryColor"> & { timezone?: string };
  initialName?: string;
  submitLabel: string;
  pendingText?: string;
  leading?: ReactNode;
  busy?: boolean;
  onSuccess?: () => void;
}

export function StoreForm({ action, store, initialName, submitLabel, pendingText, leading, busy, onSuccess }: StoreFormProps) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(action, {});

  const handled = useRef<FormState | null>(null);

  useEffect(() => {
    if (!state.ok || handled.current === state) return;
    handled.current = state;
    onSuccess?.();
  }, [state, onSuccess]);

  return (
    <form action={formAction} className="grid gap-5">
      <FormMessage state={state} />

      <p className="text-xs text-muted-foreground">
        Los campos con <span className="text-destructive">*</span> son obligatorios.
      </p>

      {leading}

      <TextField
        label="Nombre comercial"
        name="name"
        showRequired
        defaultValue={store?.name ?? initialName}
        autoComplete="organization"
        minLength={2}
        maxLength={80}
        placeholder="Ej. MioShop"
        hint="Tu enlace del catálogo se forma con el nombre."
        state={state}
      />
      <TextAreaField
        label="Descripción breve"
        name="description"
        optional
        defaultValue={store?.description ?? ""}
        maxLength={280}
        placeholder="Ej. Moda femenina, blusas y vestidos"
        hint="Máximo 280 caracteres."
        state={state}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <WhatsappField state={state} defaultValue={store?.whatsapp} />
        <TextField
          label="Ciudad"
          name="city"
          optional
          defaultValue={store?.city ?? ""}
          autoComplete="address-level2"
          maxLength={80}
          placeholder="Ej. Cochabamba"
          state={state}
        />
      </div>

      <TextField
        label="Dirección"
        name="address"
        optional
        defaultValue={store?.address ?? ""}
        autoComplete="street-address"
        maxLength={200}
        placeholder="Ej. Av. Heroínas 123"
        state={state}
      />

      <TextField
        label="Ubicación en el mapa"
        name="locationUrl"
        optional
        inputMode="url"
        defaultValue={store?.locationUrl ?? ""}
        maxLength={500}
        placeholder="Ej. https://maps.app.goo.gl/…"
        hint="Pega el enlace de Google Maps o Waze. Tus clientes lo abren desde la página de tu tienda."
        state={state}
      />

      {store?.timezone && (
        <Field label="Zona horaria" name="timezone" state={state} hint="Define el inicio y fin de cada día en tus reportes.">
          {(a11y) => (
            <select
              {...a11y}
              name="timezone"
              defaultValue={state.values?.timezone ?? store.timezone}
              className="h-11 w-full rounded-xl border border-input bg-card px-3 text-base md:text-sm"
            >
              {STORE_TIMEZONES.map(([tz, label]) => (
                <option key={tz} value={tz}>
                  {label}
                </option>
              ))}
            </select>
          )}
        </Field>
      )}

      <StoreColors state={state} primary={store?.primaryColor} secondary={store?.secondaryColor} />

      <SubmitButton pending={pending || Boolean(busy)} pendingText={pendingText} className="w-full sm:w-auto sm:justify-self-end">
        {submitLabel}
      </SubmitButton>
    </form>
  );
}
