import { formatDate, formatMoney } from "@modaflow/ui/lib/format";
import { cn } from "@modaflow/ui/lib/utils";
import { setVersionHonorAction } from "@/actions/plan-versions";
import { ActionDialog } from "@/components/action-dialog";
import type { AdminPlanVersion, PlanQr } from "@/types/admin";
import { KeepPriceFields } from "./keep-price-fields";
import { PlanDiscountDialog } from "./plan-discount-dialog";
import { VersionDiscounts } from "./version-discounts";
import { VersionQrDialog } from "./version-qr-dialog";

function stateText(v: AdminPlanVersion, today: string) {
  if (!v.supersededAt) return { text: "Vigente: precio para nuevas contrataciones", tone: "text-primary" };
  if (!v.honoredUntil) return { text: "Sus tiendas conservan el precio para siempre", tone: "text-ink-2" };
  if (v.honoredUntil < today) return { text: `Conservaron el precio hasta el ${v.honoredUntil}`, tone: "text-muted-foreground" };
  return { text: `Sus tiendas conservan el precio hasta el ${v.honoredUntil}`, tone: "text-amber-700 dark:text-amber-400" };
}

interface Props {
  planId: string;
  versions: AdminPlanVersion[];
  qrs: Map<string, PlanQr>;
  today: string;
  noticeDays: number;
  canEdit: boolean;
}

export function VersionList({ planId, versions, qrs, today, noticeDays, canEdit }: Props) {
  return (
    <ul className="grid gap-2">
      {versions.map((v) => {
        const s = stateText(v, today);
        const qr = qrs.get(v.id);
        return (
          <li key={v.id} className="flex flex-wrap items-center gap-3 rounded-xl border px-3 py-2">
            <div className="grid min-w-0 flex-1 gap-0.5">
              <span className="font-semibold">
                <span className="font-mono text-xs">{v.code}</span> · {formatMoney(v.priceCents / 100)} · {v._count.subscriptions} tiendas
              </span>
              <span className={cn("text-xs font-bold", s.tone)}>{s.text}</span>
              {qr?.isChargeable && (
                <span className="text-xs text-muted-foreground">
                  {qr.qrImageUrl ? `QR propio${qr.qrExpiresOn ? ` · vence el ${qr.qrExpiresOn}` : ""}` : "Sin QR propio: se muestra el QR general"}
                </span>
              )}
              <VersionDiscounts discounts={v.discounts} priceCents={v.priceCents} today={today} canEdit={canEdit} />
              <span className="text-xs text-muted-foreground">
                Creada el {formatDate(v.createdAt)}
                {v.createdBy ? ` por ${v.createdBy.name}` : ""} · {v.maxProducts} productos · {v.aiAnalysesLimit} IA
              </span>
            </div>
            {canEdit && !v.supersededAt && v.priceCents > 0 && <PlanDiscountDialog planId={planId} versionId={v.id} code={v.code} today={today} />}
            {canEdit && qr && <VersionQrDialog version={qr} />}
            {canEdit && v.supersededAt && (
              <ActionDialog
                trigger="Cambiar"
                title={`Precio de ${v.code}`}
                description={`Hasta cuándo las ${v._count.subscriptions} tiendas en esta versión renuevan a ${formatMoney(v.priceCents / 100)}. Acortar la fecha exige el aviso mínimo y les notificamos.`}
                confirm="Guardar"
                action={setVersionHonorAction.bind(null, planId, v.id)}
              >
                <KeepPriceFields name="keep" noticeDays={noticeDays} initial={v.honoredUntil ? "UNTIL" : "FOREVER"} until={v.honoredUntil} />
              </ActionDialog>
            )}
          </li>
        );
      })}
    </ul>
  );
}
