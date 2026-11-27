import Link from "next/link";
import { SETTINGS_QRS } from "@/config/payment-qrs";
import type { PlatformSettingsView } from "@/types/admin";
import { QrExpiry } from "./qr-expiry";
import { QrUpload } from "./settings-form";

export function PaymentQrs({ settings, canEdit }: { settings: PlatformSettingsView; canEdit: boolean }) {
  return (
    <div className="grid gap-4">
      <p className="text-xs text-muted-foreground">
        Cada versión de plan tiene su propio QR con el monto exacto: se configura en{" "}
        <Link href="/planes" className="font-bold text-primary underline-offset-2 hover:underline">
          Planes → QR de pago
        </Link>
        . Estos QR son para cobrar suscripciones, no el del catálogo ni el de las tiendas.
      </p>
      {SETTINGS_QRS.map((qr) => {
        const url = qr.url(settings);
        return (
          <section key={qr.slot} className="grid gap-2 rounded-2xl border bg-card p-4 shadow-sm">
            <b>{qr.title}</b>
            <p className="text-xs text-muted-foreground">{qr.description}</p>
            <QrUpload url={url} target={{ slot: qr.slot }} alt={qr.title} disabled={!canEdit} />
            {url && <QrExpiry target={{ slot: qr.slot }} expiresOn={qr.expiresOn(settings)} disabled={!canEdit} />}
          </section>
        );
      })}
    </div>
  );
}
