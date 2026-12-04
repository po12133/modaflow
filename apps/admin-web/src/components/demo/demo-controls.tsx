"use client";

import { Eye, EyeOff, RotateCcw, Save, Unlink } from "lucide-react";
import { useState, useTransition } from "react";
import type { ActionResult } from "@modaflow/ui/types/actions";
import { InlineConfirm } from "@modaflow/ui/components/inline-confirm";
import { releaseDemoAction, restoreDemoAction, saveDemoBaseAction, setDemoModeAction } from "@/actions/demo";
import type { DemoStatus, DemoView } from "@/types/demo";

const btn = "inline-flex h-9 items-center gap-1.5 rounded-lg border bg-card px-3 text-xs font-bold disabled:opacity-60";

export function DemoControls({ demo }: { demo: DemoStatus }) {
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  function run(action: () => Promise<ActionResult<DemoView>>, done: string) {
    setMessage(null);
    start(async () => {
      const res = await action();
      setMessage(res.ok ? { ok: true, text: done } : { ok: false, text: res.message });
    });
  }

  const live = demo.mode === "LIVE";
  return (
    <section aria-label="Acciones de la demo" className="grid gap-2">
      <div className="flex flex-wrap gap-2">
        <InlineConfirm
          trigger={
            <>
              <Save className="size-3.5" aria-hidden="true" /> Guardar como base
            </>
          }
          question={demo.base ? "Reemplaza la base anterior por el estado actual de la tienda." : "El estado actual será el punto de restauración."}
          confirmLabel="Sí, guardar"
          danger={false}
          onConfirm={() => run(saveDemoBaseAction, "Base guardada.")}
          pending={pending}
          disabled={pending}
          triggerClassName={btn}
        />
        <button
          type="button"
          className={btn}
          disabled={pending || (!live && !demo.base)}
          onClick={() => run(() => setDemoModeAction(live ? "PREPARING" : "LIVE"), live ? "Demo oculta: se cerraron sus sesiones." : "Demo publicada.")}
        >
          {live ? <EyeOff className="size-3.5" aria-hidden="true" /> : <Eye className="size-3.5" aria-hidden="true" />}
          {live ? "Despublicar" : "Publicar"}
        </button>
        <InlineConfirm
          trigger={
            <>
              <RotateCcw className="size-3.5" aria-hidden="true" /> Restaurar ahora
            </>
          }
          question="Se borra lo que hicieron los visitantes y vuelve la base."
          confirmLabel="Sí, restaurar"
          onConfirm={() => run(restoreDemoAction, "Tienda restaurada a su base.")}
          pending={pending}
          disabled={pending || !demo.base}
          triggerClassName={btn}
        />
        <InlineConfirm
          trigger={
            <>
              <Unlink className="size-3.5" aria-hidden="true" /> Quitar marca de demo
            </>
          }
          question="La tienda vuelve a ser normal, su suscripción vence y se borra la base."
          confirmLabel="Sí, quitar"
          onConfirm={() => run(releaseDemoAction, "La tienda ya no es la demo.")}
          pending={pending}
          disabled={pending}
          triggerClassName={`${btn} text-destructive`}
        />
      </div>
      {message && (
        <p
          role={message.ok ? "status" : "alert"}
          className={message.ok ? "text-xs font-semibold text-success-foreground" : "text-xs font-semibold text-destructive"}
        >
          {message.text}
        </p>
      )}
    </section>
  );
}
