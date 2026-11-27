"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { CircleAlert } from "lucide-react";
import { onboardingAction } from "@/actions/store";
import { LogoPicker } from "@/components/store/logo-picker";
import { StoreForm } from "@/components/store/store-form";
import { uploadStoreLogo } from "@/services/store-logo";

const WELCOME_URL = "/dashboard?bienvenida=1";

export function OnboardingForm({ initialName }: { initialName: string }) {
  const router = useRouter();
  const [logo, setLogo] = useState<Blob | null>(null);
  const [phase, setPhase] = useState<"form" | "finishing" | "logo-failed">("form");

  const finish = useCallback(async () => {
    setPhase("finishing");
    if (logo && !(await uploadStoreLogo(logo))) return setPhase("logo-failed");
    router.replace(WELCOME_URL);
  }, [logo, router]);

  if (phase === "logo-failed") {
    return (
      <div className="grid gap-4">
        <p role="alert" className="flex items-start gap-2 rounded-xl bg-destructive/10 px-3 py-2.5 text-sm font-semibold text-destructive">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          Tu tienda está lista, pero no pudimos subir el logo. Puedes subirlo después en Catálogo → Configuración.
        </p>
        <Link
          href={WELCOME_URL}
          replace
          className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-bold text-white sm:justify-self-end"
        >
          Ir a mi tienda
        </Link>
      </div>
    );
  }

  return (
    <StoreForm
      action={onboardingAction}
      initialName={initialName}
      submitLabel="Crear mi tienda"
      pendingText="Creando tu tienda…"
      busy={phase === "finishing"}
      onSuccess={finish}
      leading={<LogoPicker value={logo} onChange={setLogo} disabled={phase === "finishing"} />}
    />
  );
}
