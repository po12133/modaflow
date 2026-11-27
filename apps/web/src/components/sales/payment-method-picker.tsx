import { Banknote, CreditCard, QrCode, Send, Wallet } from "lucide-react";
import { Input } from "@modaflow/ui/components/ui/input";
import { formatMoney, PAYMENT_LABELS } from "@modaflow/ui/lib/format";
import { cn } from "@modaflow/ui/lib/utils";
import { cashShortcuts, type CashState } from "@/lib/cash";
import { fromCents } from "@/lib/sale-math";
import type { PaymentMethod } from "@/types";

const METHODS: { value: PaymentMethod; icon: typeof Banknote }[] = [
  { value: "CASH", icon: Banknote },
  { value: "QR", icon: QrCode },
  { value: "TRANSFER", icon: Send },
  { value: "OTHER", icon: Wallet },
];

const NOTE = "flex items-start gap-2 rounded-xl bg-[#e7efff] px-3 py-2 text-sm text-[#2357b8]";

interface Props {
  method: PaymentMethod | null;
  onMethodChange: (method: PaymentMethod) => void;
  totalCents: number;
  received: string;
  onReceivedChange: (value: string) => void;
  cash: CashState;
}

function CashPanel({ totalCents, received, onReceivedChange, cash }: Omit<Props, "method" | "onMethodChange">) {
  return (
    <div className="grid gap-2">
      <label htmlFor="received" className="text-sm font-semibold text-ink-2">
        Monto recibido <span className="font-normal text-muted-foreground">(opcional)</span>
      </label>
      <Input
        id="received"
        inputMode="decimal"
        value={received}
        onChange={(e) => onReceivedChange(e.target.value)}
        placeholder={fromCents(totalCents)}
        aria-invalid={cash.invalid}
        className="h-12 text-lg font-bold"
      />
      <div className="flex flex-wrap gap-2">
        {cashShortcuts(totalCents).map((v) => (
          <button key={v} type="button" onClick={() => onReceivedChange(fromCents(v))} className="h-9 rounded-lg border bg-card px-3 text-sm font-semibold">
            {v === totalCents ? "Exacto" : formatMoney(fromCents(v))}
          </button>
        ))}
      </div>
      {cash.invalid && <p className="text-xs font-semibold text-destructive">El monto recibido es menor al total.</p>}
      {cash.changeCents !== null && (
        <p className="rounded-xl bg-success/10 px-3 py-2 text-base font-extrabold text-success-foreground" aria-live="polite">
          Cambio: {formatMoney(fromCents(cash.changeCents))}
        </p>
      )}
    </div>
  );
}

export function PaymentMethodPicker({ method, onMethodChange, ...cash }: Props) {
  return (
    <>
      <fieldset className="grid gap-2">
        <legend className="mb-1 text-sm font-semibold text-ink-2">Método de pago</legend>
        <div className="grid grid-cols-2 gap-2">
          {METHODS.map(({ value, icon: Icon }) => (
            <button
              key={value}
              type="button"
              onClick={() => onMethodChange(value)}
              aria-pressed={method === value}
              className={cn(
                "flex h-14 items-center justify-center gap-2 rounded-xl border text-sm font-bold",
                method === value ? "border-primary bg-secondary text-violet-strong" : "bg-card text-ink-2",
              )}
            >
              <Icon className="size-5" aria-hidden="true" /> {PAYMENT_LABELS[value]}
            </button>
          ))}
        </div>
      </fieldset>
      {method === "CASH" && <CashPanel {...cash} />}
      {method === "QR" && (
        <p className={NOTE}>
          <QrCode className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          Muestra el QR de tu banco y verifica en tu celular que el pago llegó antes de confirmar.
        </p>
      )}
      {method === "TRANSFER" && (
        <p className={NOTE}>
          <CreditCard className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          Verifica que la transferencia llegó a tu cuenta antes de confirmar.
        </p>
      )}
    </>
  );
}
