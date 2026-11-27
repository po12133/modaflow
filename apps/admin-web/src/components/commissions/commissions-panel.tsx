import { formatDate, formatMoney } from "@modaflow/ui/lib/format";
import { payCommissionsAction } from "@/actions/commissions";
import { ActionDialog } from "@/components/action-dialog";
import type { CommissionsView } from "@/types/commissions";

export function CommissionsPanel({ data }: { data: CommissionsView }) {
  if (data.pending.length === 0 && data.paid.length === 0) return null;
  return (
    <section aria-labelledby="commissions-title" className="grid gap-3 rounded-2xl border bg-card p-4 shadow-sm">
      <div>
        <h2 id="commissions-title" className="text-lg font-extrabold">
          Comisiones por pagar
        </h2>
        <p className="text-xs text-muted-foreground">
          Se generan con cada pago aprobado que usó un código con comisión. Al pagarlas se registran como un solo gasto de marketing.
        </p>
      </div>
      {data.pending.length === 0 ? (
        <p className="text-sm text-muted-foreground">No hay comisiones pendientes.</p>
      ) : (
        <ul className="grid gap-2">
          {data.pending.map((g) => (
            <li key={g.payee} className="flex flex-wrap items-center gap-3 rounded-xl border px-3 py-2">
              <div className="grid min-w-0 flex-1 gap-0.5">
                <span className="flex flex-wrap items-baseline gap-2">
                  <b>{g.payee}</b>
                  <span className="text-sm font-extrabold text-primary">{formatMoney(Number(g.total))}</span>
                </span>
                <span className="text-xs text-muted-foreground">
                  {g.count} {g.count === 1 ? "pago" : "pagos"} · códigos {g.codes.join(", ")} · desde el {formatDate(g.since)}
                </span>
              </div>
              <ActionDialog
                trigger={`Pagar ${formatMoney(Number(g.total))}`}
                title={`Pagar comisiones de ${g.payee}`}
                description={`Se registra un gasto pagado hoy por ${formatMoney(Number(g.total))} (${g.count} ${g.count === 1 ? "comisión" : "comisiones"}). Hazlo después de transferirle el dinero.`}
                confirm="Registrar pago"
                requireReason={false}
                action={payCommissionsAction.bind(null, g.payee)}
              />
            </li>
          ))}
        </ul>
      )}
      {data.paid.length > 0 && (
        <details className="text-sm">
          <summary className="cursor-pointer font-semibold text-muted-foreground">Últimas comisiones pagadas</summary>
          <ul className="mt-2 grid gap-1">
            {data.paid.map((c) => (
              <li key={c.id} className="text-xs text-muted-foreground">
                {formatDate(c.paidAt)} · <b className="text-foreground">{c.payee}</b> · {formatMoney(Number(c.amount))} ({c.percent} % de un pago de {c.tenant}{" "}
                con {c.code})
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
