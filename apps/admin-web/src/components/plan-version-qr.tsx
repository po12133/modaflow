import { formatDate, formatMoney } from "@modaflow/ui/lib/format";
import { cn } from "@modaflow/ui/lib/utils";
import type { PlanQr } from "@/types/admin";
import { QrExpiry } from "./qr-expiry";
import { QrUpload } from "./settings-form";

function versionStatus(v: PlanQr): { text: string; tone: string } {
  if (v.isCurrent) return { text: "Vigente: se cobra a las tiendas nuevas", tone: "bg-secondary text-violet-strong" };
  if (!v.isChargeable) return { text: "Ya no se cobra: su QR no se muestra", tone: "bg-muted text-muted-foreground" };
  if (!v.honoredUntil) return { text: "Precio conservado para siempre", tone: "bg-amber-50 text-amber-800" };
  return { text: `Precio conservado hasta el ${formatDate(`${v.honoredUntil}T12:00:00Z`)}`, tone: "bg-amber-50 text-amber-800" };
}

export function PlanVersionQr({ version: v, canEdit }: { version: PlanQr; canEdit: boolean }) {
  const status = versionStatus(v);
  return (
    <li className="grid gap-2 border-t pt-3 first:border-0 first:pt-0">
      <div className="flex flex-wrap items-baseline gap-2">
        <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs font-bold">{v.code}</span>
        <span className="text-sm font-bold text-primary">{formatMoney(v.priceCents / 100)}</span>
        <span className={cn("rounded-full px-2 py-0.5 text-xs font-bold", status.tone)}>{status.text}</span>
      </div>
      <p className="text-xs text-muted-foreground">
        {v.subscriptions === 1 ? "1 tienda en esta versión" : `${v.subscriptions} tiendas en esta versión`}
        {!v.qrImageUrl && v.isChargeable && " · sin QR propio, se usa el QR general"}
      </p>
      <QrUpload url={v.qrImageUrl} version={v.id} alt={`QR de ${v.name} (${v.code})`} disabled={!canEdit} />
      {v.qrImageUrl && <QrExpiry version={v.id} expiresOn={v.qrExpiresOn} disabled={!canEdit} />}
    </li>
  );
}
