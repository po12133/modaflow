"use client";

import { LoaderCircle } from "lucide-react";
import { useRef, useState, useTransition } from "react";
import { redeemCodeAction } from "@/actions/subscription";
import type { RedeemedKind } from "@modaflow/ui/types/billing";

const DONE: Record<RedeemedKind, string> = {
  DISCOUNT: "Código aplicado: el descuento se usa en tu próximo pago.",
  REFERRAL: "Código de invitación aplicado: el descuento se usa en tu próximo pago.",
  GIFT: "Código canjeado: lo aplicamos a tu plan en unos segundos. Te avisaremos en Notificaciones.",
};

export function RedeemCodeForm({ hint }: { hint: string }) {
  const form = useRef<HTMLFormElement>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  function submit(data: FormData) {
    setMessage(null);
    start(async () => {
      const res = await redeemCodeAction(data);
      setMessage(res.ok ? { ok: true, text: DONE[res.data] } : { ok: false, text: res.message });
      if (res.ok) form.current?.reset();
    });
  }
  return (
    <form ref={form} action={submit} className="grid gap-2">
      <label htmlFor="discount-code" className="text-sm font-semibold">
        ¿Tienes un código?
      </label>
      <div className="flex gap-2">
        <input
          id="discount-code"
          name="code"
          required
          minLength={3}
          maxLength={30}
          autoComplete="off"
          placeholder="VERANO26"
          className="h-11 min-w-0 flex-1 rounded-xl border bg-card px-3 text-base uppercase md:text-sm"
        />
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-white disabled:opacity-60"
        >
          {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
          Aplicar
        </button>
      </div>
      <p className="text-xs text-muted-foreground">{hint}</p>
      {message && (
        <p
          role={message.ok ? "status" : "alert"}
          className={message.ok ? "text-sm font-semibold text-success-foreground" : "text-sm font-semibold text-destructive"}
        >
          {message.text}
        </p>
      )}
    </form>
  );
}
