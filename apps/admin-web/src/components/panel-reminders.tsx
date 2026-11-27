import { BellRing, ChevronRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@modaflow/ui/lib/utils";
import { AI_CREDIT_PROVIDERS } from "@/config/expenses";
import { dueText } from "@/lib/expense-dates";
import type { PanelReminders as Data } from "@/types/expenses";

interface Item {
  key: string;
  title: string;
  detail: string;
  daysLeft: number | null;
  href: string;
}

function items(data: Data): Item[] {
  const qrs = data.qrs.map((q) => ({
    key: `qr-${q.versionCode ?? "general"}`,
    title: q.scope === "PLAN" ? `QR del plan ${q.name}` : "QR general",
    detail: q.daysLeft === null ? "Sin fecha de vencimiento" : `${dueText(q.daysLeft)} (${q.expiresOn})`,
    daysLeft: q.daysLeft,
    href: "/configuracion?tab=pagos",
  }));
  const renewals = (data.expenses?.renewals ?? []).map((e) => ({
    key: e.id,
    title: `Renovar: ${e.concept}`,
    detail: `${dueText(e.daysLeft)} (${e.serviceTo})`,
    daysLeft: e.daysLeft,
    href: "/gastos",
  }));
  const bills = (data.expenses?.bills ?? [])
    .filter((e) => e.notify)
    .map((e) => ({ key: e.id, title: `Pagar: ${e.concept}`, detail: `${dueText(e.daysLeft)} (${e.dueOn})`, daysLeft: e.daysLeft, href: "/gastos" }));
  const credits = data.aiCredits.map((c) => ({
    key: `ai-${c.provider}`,
    title: `Crédito de IA: ${AI_CREDIT_PROVIDERS[c.provider].label}`,
    detail: c.expired ? `Paquete vencido el ${c.to}` : `Quedan US$ ${c.remainingUsd.toFixed(2)} (${c.percentLeft}%)`,
    daysLeft: c.expired ? -1 : 0,
    href: "/consumo",
  }));
  return [...credits, ...qrs, ...renewals, ...bills].sort((a, b) => (a.daysLeft ?? Infinity) - (b.daysLeft ?? Infinity));
}

export function PanelReminders({ data }: { data: Data }) {
  const list = items(data);
  if (list.length === 0) return null;
  return (
    <section
      aria-labelledby="panel-reminders"
      className="grid gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-4 shadow-sm dark:border-amber-700 dark:bg-amber-950/40"
    >
      <h2 id="panel-reminders" className="flex items-center gap-2 text-sm font-extrabold">
        <BellRing className="size-4" aria-hidden="true" />
        Pendientes ({list.length})
      </h2>
      <ul className="grid gap-2">
        {list.map((i) => (
          <li key={i.key}>
            <Link href={i.href} className="flex items-center gap-3 rounded-xl border bg-card px-3 py-2">
              <span className="grid min-w-0 flex-1 gap-0.5">
                <span className="font-semibold">{i.title}</span>
                <span className={cn("text-xs font-bold", i.daysLeft !== null && i.daysLeft < 0 ? "text-destructive" : "text-amber-700 dark:text-amber-400")}>
                  {i.detail}
                </span>
              </span>
              <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
