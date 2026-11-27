"use client";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@modaflow/ui/components/ui/dialog";
import { formatMoney } from "@modaflow/ui/lib/format";
import { QrExpiry } from "@/components/qr-expiry";
import { QrUpload } from "@/components/settings-form";
import type { PlanQr } from "@/types/admin";

function description(v: PlanQr) {
  const amount = formatMoney(v.priceCents / 100);
  if (v.isCurrent) return `QR con el monto de ${amount} para las tiendas que contratan ${v.name} desde ahora. Si no tiene QR propio, se muestra el QR general.`;
  if (!v.isChargeable) return `Esta versión ya no se cobra: su QR no se muestra a ninguna tienda.`;
  return `QR con el monto de ${amount} para las ${v.subscriptions} tiendas que conservan el precio de ${v.code}. Si no tiene QR propio, se muestra el QR general.`;
}

export function VersionQrDialog({ version: v }: { version: PlanQr }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className="h-10 rounded-xl border bg-card px-3 text-sm font-bold">
          QR de pago
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{`QR de pago de ${v.code}`}</DialogTitle>
          <DialogDescription>{description(v)}</DialogDescription>
        </DialogHeader>
        <QrUpload url={v.qrImageUrl} target={{ version: v.id }} alt={`QR de ${v.name} (${v.code})`} disabled={false} />
        {v.qrImageUrl && <QrExpiry target={{ version: v.id }} expiresOn={v.qrExpiresOn} disabled={false} />}
        <p className="text-xs text-muted-foreground">Indica hasta cuándo vale el QR: te avisamos 7 días antes y, si vence, deja de mostrarse.</p>
        <DialogFooter>
          <DialogClose asChild>
            <button type="button" className="h-11 rounded-xl border px-4 text-sm font-bold">
              Cerrar
            </button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
