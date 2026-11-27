import Link from "next/link";
import { QrExpiry } from "./qr-expiry";
import { QrUpload } from "./settings-form";

export function PaymentQrs({ general, generalExpiresOn, canEdit }: { general: string | null; generalExpiresOn: string | null; canEdit: boolean }) {
  return (
    <section className="grid gap-2 rounded-2xl border bg-card p-4 shadow-sm">
      <b>QR general</b>
      <p className="text-xs text-muted-foreground">
        Se muestra en las versiones de plan que no tienen QR propio. El QR con el monto de cada versión se configura en{" "}
        <Link href="/planes" className="font-bold text-primary underline-offset-2 hover:underline">
          Planes → QR de pago
        </Link>
        . Es el QR para cobrar suscripciones, no el del catálogo ni el de las tiendas.
      </p>
      <QrUpload url={general} alt="QR general de ModaFlow" disabled={!canEdit} />
      {general && <QrExpiry version={null} expiresOn={generalExpiresOn} disabled={!canEdit} />}
    </section>
  );
}
