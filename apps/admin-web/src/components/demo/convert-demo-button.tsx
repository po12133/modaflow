"use client";

import { MonitorPlay } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { InlineConfirm } from "@modaflow/ui/components/inline-confirm";
import { convertToDemoAction } from "@/actions/demo";

export function ConvertDemoButton({ tenantId }: { tenantId: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function convert() {
    setError(null);
    start(async () => {
      const res = await convertToDemoAction(tenantId);
      if (res.ok) router.push("/demo");
      else setError(res.message);
    });
  }

  return (
    <div className="grid justify-items-start gap-1">
      <InlineConfirm
        trigger={
          <>
            <MonitorPlay className="size-3.5" aria-hidden="true" /> Convertir en demo
          </>
        }
        question="Pasa al plan Demo sin vencimiento y la podrán usar los visitantes cuando la publiques."
        confirmLabel="Sí, convertir"
        onConfirm={convert}
        pending={pending}
        disabled={pending}
        triggerClassName="inline-flex h-9 items-center gap-1.5 rounded-lg border bg-card px-3 text-xs font-bold disabled:opacity-60"
      />
      {error && (
        <p role="alert" className="text-xs font-semibold text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
