import Link from "next/link";
import { formatMoney } from "@modaflow/ui/lib/format";
import { cn } from "@modaflow/ui/lib/utils";
import { AI_CREDIT_PROVIDERS } from "@/config/expenses";
import { dueText } from "@/lib/expense-dates";
import type { AiCreditProvider, AiCredits, AiCreditStatus } from "@/types/consumption";

const usd = (n: number) => `US$ ${n.toFixed(2)}`;

function tone(c: AiCreditStatus) {
  if (c.expired || c.remainingUsd <= 0) return { bar: "bg-destructive", text: "text-destructive" };
  if (c.low) return { bar: "bg-amber-500", text: "text-amber-700 dark:text-amber-400" };
  return { bar: "bg-primary", text: "text-ink-2" };
}

function Card({ provider, c, inUse }: { provider: AiCreditProvider; c: AiCreditStatus | null; inUse: boolean }) {
  const t = c && tone(c);
  return (
    <section className="grid content-start gap-2 rounded-2xl border bg-card p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <b>{AI_CREDIT_PROVIDERS[provider].label}</b>
        {inUse && <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">En uso</span>}
      </div>
      {!c || !t ? (
        <p className="text-sm text-muted-foreground">
          Sin crédito registrado. Regístralo en{" "}
          <Link href="/gastos" className="font-semibold text-primary underline">
            Gastos
          </Link>{" "}
          con la categoría Inteligencia artificial.
        </p>
      ) : (
        <>
          <p className="text-2xl font-extrabold tabular-nums">
            {usd(c.remainingUsd)} <span className="text-sm font-semibold text-muted-foreground">de {usd(c.creditUsd)}</span>
          </p>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div className={cn("h-full rounded-full", t.bar)} style={{ width: `${Math.min(100, c.percentLeft)}%` }} />
          </div>
          <p className={cn("text-xs font-bold", t.text)}>
            {c.mode === "PERIOD"
              ? c.expired
                ? `Paquete vencido el ${c.to}`
                : `${dueText(c.daysLeft ?? 0)} (${c.to}) · queda ${c.percentLeft}%`
              : `Queda ${c.percentLeft}% · dura hasta agotarse`}
          </p>
          <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
            <dt className="text-muted-foreground">Consumido</dt>
            <dd className="text-right tabular-nums">{usd(c.consumedUsd)}</dd>
            <dt className="text-muted-foreground">Pagaste</dt>
            <dd className="text-right tabular-nums">{formatMoney(c.paidBob)}</dd>
            <dt className="text-muted-foreground">Costo real de lo consumido</dt>
            <dd className="text-right tabular-nums">{formatMoney(c.consumedBob)}</dd>
            <dt className="text-muted-foreground">Bs por US$ de crédito</dt>
            <dd className="text-right tabular-nums">{c.bobPerUsd.toFixed(2)}</dd>
          </dl>
          <p className="text-xs text-muted-foreground">
            {c.source === "GATEWAY" ? "Saldo leído de TeamSocLo: incluye pruebas y todo uso de la clave. " : "Saldo estimado con los análisis registrados. "}
            {c.mode === "PERIOD" ? `Paquete desde ${c.from}.` : `${c.loads} ${c.loads === 1 ? "carga" : "cargas"} desde ${c.from}.`}
            {c.unpricedModels.length > 0 && ` Sin precio de lista: ${c.unpricedModels.join(", ")} (no se cuentan).`}
          </p>
        </>
      )}
    </section>
  );
}

export function AiCreditCards({ data, only }: { data: AiCredits; only?: AiCreditProvider }) {
  const providers = (Object.keys(AI_CREDIT_PROVIDERS) as AiCreditProvider[]).filter((p) => !only || p === only);
  return (
    <div className="grid gap-2">
      <div className={cn("grid gap-3", providers.length > 1 && "md:grid-cols-2")}>
        {providers.map((p) => (
          <Card key={p} provider={p} c={data[p]} inUse={data.currentProvider === p} />
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        TeamSocLo: el saldo se lee de su gateway con la clave configurada. Claude: se estima con el precio de lista (incluida la caché) de los análisis hechos
        con ese proveedor; las pruebas de conexión no se cuentan y el saldo exacto está en console.anthropic.com. El costo real usa lo que pagaste por el
        crédito.
      </p>
    </div>
  );
}
