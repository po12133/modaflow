import { CircleAlert } from "lucide-react";
import Link from "next/link";
import { Alert, AlertDescription } from "@modaflow/ui/components/ui/alert";

const DANGER = "border-destructive/30 bg-destructive/5 text-destructive";

export function ProductLimitAlert({ limit }: { limit: number }) {
  return (
    <Alert className="border-amber/40 bg-amber/10">
      <CircleAlert aria-hidden="true" />
      <AlertDescription className="text-ink-2">
        Alcanzaste el límite de {limit} productos de tu plan. Elimina productos que ya no vendes o{" "}
        <Link href="/dashboard/suscripcion" className="font-bold text-primary underline">
          cambia de plan
        </Link>
        .
      </AlertDescription>
    </Alert>
  );
}

export function FormMessage({ text }: { text: string }) {
  return (
    <Alert role="alert" className={DANGER}>
      <CircleAlert aria-hidden="true" />
      <AlertDescription className="text-current">{text}</AlertDescription>
    </Alert>
  );
}

export function InactiveSubscriptionAlert() {
  return (
    <Alert className={DANGER}>
      <CircleAlert aria-hidden="true" />
      <AlertDescription className="text-current">Tu suscripción no está activa: no puedes registrar ni editar prendas.</AlertDescription>
    </Alert>
  );
}
