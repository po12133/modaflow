"use client";

import { BellOff, BellRing, LoaderCircle } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { registerPushDeviceAction, removePushDeviceAction } from "@/actions/push";
import { currentPushToken, pushSupported, subscribeToPush, unsubscribeFromPush } from "@/services/push-browser";
import type { PushClientConfig } from "@/types/push";

type State = "checking" | "unsupported" | "denied" | "off" | "on";

const MESSAGES: Record<Exclude<State, "on" | "off">, string> = {
  checking: "Revisando este dispositivo…",
  unsupported:
    "Este navegador no admite notificaciones. En iPhone, primero agrega ModaFlow a la pantalla de inicio (Compartir › Agregar a inicio) y ábrelo desde ahí.",
  denied: "Bloqueaste las notificaciones para ModaFlow. Actívalas en los permisos del sitio de tu navegador y vuelve a intentarlo.",
};

export function PushToggle({ config }: { config: PushClientConfig }) {
  const [state, setState] = useState<State>("checking");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  useEffect(() => {
    let alive = true;
    (async () => {
      const next: State = !(await pushSupported())
        ? "unsupported"
        : Notification.permission === "denied"
          ? "denied"
          : (await currentPushToken(config))
            ? "on"
            : "off";
      if (alive) setState(next);
    })();
    return () => {
      alive = false;
    };
  }, [config]);

  function enable() {
    setError(null);
    start(async () => {
      try {
        const token = await subscribeToPush(config);
        const res = await registerPushDeviceAction(token, navigator.userAgent);
        if (res.ok) setState("on");
        else setError(res.message);
      } catch {
        setState(Notification.permission === "denied" ? "denied" : "off");
        if (Notification.permission !== "denied") setError("No se pudo activar. Intenta de nuevo.");
      }
    });
  }

  function disable() {
    setError(null);
    start(async () => {
      const token = await currentPushToken(config);
      if (token) await removePushDeviceAction(token);
      await unsubscribeFromPush(config);
      setState("off");
    });
  }

  const on = state === "on";
  return (
    <section className="flex flex-wrap items-center gap-3 rounded-2xl border bg-card p-4 shadow-sm">
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
        {on ? <BellRing className="size-5" aria-hidden="true" /> : <BellOff className="size-5" aria-hidden="true" />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-bold">Notificaciones en este dispositivo</p>
        <p className="text-sm text-muted-foreground">
          {state === "on"
            ? "Activadas: recibirás los avisos aunque ModaFlow esté cerrado."
            : state === "off"
              ? "Recibe los mismos avisos que llegan a tu correo, al instante."
              : MESSAGES[state]}
        </p>
        {error && (
          <p role="alert" className="mt-1 text-sm font-semibold text-destructive">
            {error}
          </p>
        )}
      </div>
      {(state === "on" || state === "off") && (
        <button
          type="button"
          onClick={on ? disable : enable}
          disabled={pending}
          className={
            on
              ? "inline-flex h-10 items-center gap-2 rounded-xl border bg-card px-4 text-sm font-bold"
              : "inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-white"
          }
        >
          {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
          {on ? "Desactivar" : "Activar"}
        </button>
      )}
    </section>
  );
}
