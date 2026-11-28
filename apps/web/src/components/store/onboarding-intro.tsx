import { BadgeCheck, Gift } from "lucide-react";

export function OnboardingIntro({ paid, planName }: { paid: boolean; planName: string | null }) {
  return (
    <div className="mb-6 flex items-start gap-3 rounded-2xl bg-gradient-to-r from-secondary to-pink/10 p-4 text-sm text-violet-strong">
      {paid ? <BadgeCheck className="mt-0.5 size-5 shrink-0" aria-hidden="true" /> : <Gift className="mt-0.5 size-5 shrink-0" aria-hidden="true" />}
      {paid ? (
        <p>
          Tu pago fue aprobado y tu <strong>plan {planName}</strong> está activo. Configura tu tienda para empezar a usar todo el panel.
        </p>
      ) : (
        <p>
          Al terminar se activa tu <strong>prueba gratuita de 14 días</strong> con el plan Gratis: con escaneos de prendas con IA incluidos. Sin tarjeta.
        </p>
      )}
    </div>
  );
}
