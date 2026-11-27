"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { Field } from "@modaflow/ui/components/form";
import { Input } from "@modaflow/ui/components/ui/input";
import { CountryFlag } from "@/components/common/country-flag";
import { PHONE_COUNTRIES } from "@/config/phone-countries";
import { findPhoneCountry, splitPhone } from "@/lib/phone";
import type { FormState } from "@/lib/types";

interface WhatsappFieldProps {
  state: FormState;
  defaultValue?: string;
}

export function WhatsappField({ state, defaultValue }: WhatsappFieldProps) {
  const initial = splitPhone(defaultValue);
  const [dialCode, setDialCode] = useState(state.values?.whatsappCountry ?? initial.dialCode);
  const country = findPhoneCountry(dialCode);

  return (
    <Field label="WhatsApp" name="whatsapp" state={state} showRequired hint="El número donde tus clientes te escriben.">
      {(a11y) => (
        <div className="flex gap-2">
          <label className="relative flex h-11 shrink-0 items-center gap-2 rounded-lg border border-input px-3 text-base font-semibold transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 md:h-10 md:text-sm">
            <span className="sr-only">País</span>
            <CountryFlag iso={country.iso} />
            <span>+{country.dialCode}</span>
            <ChevronDown className="size-4 text-muted-foreground" aria-hidden="true" />
            <select
              name="whatsappCountry"
              value={dialCode}
              onChange={(e) => setDialCode(e.target.value)}
              className="absolute inset-0 cursor-pointer opacity-0"
            >
              {PHONE_COUNTRIES.map((c) => (
                <option key={c.iso} value={c.dialCode}>
                  {c.name} (+{c.dialCode})
                </option>
              ))}
            </select>
          </label>
          <Input
            name="whatsapp"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            required
            maxLength={20}
            placeholder={country.placeholder}
            defaultValue={state.values?.whatsapp ?? initial.local}
            className="h-11 min-w-0 flex-1 text-base md:h-10 md:text-sm"
            {...a11y}
          />
        </div>
      )}
    </Field>
  );
}
