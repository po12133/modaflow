import type { PlanQr } from "@/types/admin";
import { PlanVersionQr } from "./plan-version-qr";
import { QrExpiry } from "./qr-expiry";
import { QrUpload } from "./settings-form";

function byPlan(versions: PlanQr[]): PlanQr[][] {
  const groups = new Map<string, PlanQr[]>();
  for (const v of versions) groups.set(v.planCode, [...(groups.get(v.planCode) ?? []), v]);
  return [...groups.values()];
}

export function PaymentQrs({ general, generalExpiresOn, plans, canEdit }: { general: string | null; generalExpiresOn: string | null; plans: PlanQr[]; canEdit: boolean }) {
  return (
    <div className="grid content-start gap-4">
      <section className="grid gap-3 rounded-2xl border bg-card p-4 shadow-sm">
        <div>
          <b>QR por versión de plan</b>
          <p className="text-xs text-muted-foreground">
            Cada versión tiene su propio precio, así que cada una lleva su QR con el monto exacto. Las tiendas que conservan un precio anterior ven el QR de su versión. Al crear una versión nueva, sube su QR. Indica hasta cuándo vale cada QR: te avisamos 7 días antes y, si vence, deja de mostrarse (se usa el QR general si está vigente).
          </p>
        </div>
        {byPlan(plans).map((versions) => (
          <div key={versions[0]!.planCode} className="grid gap-3 rounded-xl border p-3">
            <p className="flex flex-wrap items-baseline gap-2">
              <b>{versions[0]!.planName}</b>
              {!versions[0]!.isActive && <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-bold">inactivo</span>}
            </p>
            <ul className="grid gap-4">
              {versions.map((v) => (
                <PlanVersionQr key={v.id} version={v} canEdit={canEdit} />
              ))}
            </ul>
          </div>
        ))}
      </section>
      <section className="grid gap-2 rounded-2xl border bg-card p-4 shadow-sm">
        <b>QR general</b>
        <p className="text-xs text-muted-foreground">Se muestra en las versiones que no tienen QR propio. Es el QR para cobrar suscripciones, no el del catálogo ni el de las tiendas.</p>
        <QrUpload url={general} alt="QR general de ModaFlow" disabled={!canEdit} />
        {general && <QrExpiry version={null} expiresOn={generalExpiresOn} disabled={!canEdit} />}
      </section>
    </div>
  );
}
