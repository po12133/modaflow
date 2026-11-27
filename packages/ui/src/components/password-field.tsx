"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { Field } from "./form";
import { Input } from "./ui/input";
import type { FormState } from "../types/forms";

type PasswordFieldProps = {
  label: string;
  name: string;
  state?: FormState;
  hint?: string;
  showRequired?: boolean;
  className?: string;
} & Omit<ComponentProps<typeof Input>, "name" | "id" | "type" | "defaultValue">;

export function PasswordField({ label, name, state, hint, showRequired, className, ...input }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;

  return (
    <Field label={label} name={name} state={state} hint={hint} showRequired={showRequired} className={className}>
      {(a11y) => (
        <div className="relative">
          <Input
            name={name}
            type={visible ? "text" : "password"}
            required
            autoCapitalize="none"
            spellCheck={false}
            className="h-11 pr-11 text-base md:h-10 md:text-sm"
            {...a11y}
            {...input}
          />
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
            aria-pressed={visible}
            aria-controls={a11y.id}
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-md text-muted-foreground transition hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <Icon className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </Field>
  );
}
