"use client";

import { cn } from "@modaflow/ui/lib/utils";
import { dialogField } from "@/components/action-dialog";
import { EXPENSE_BILLINGS, EXPENSE_REPEATS } from "@/config/expenses";
import type { Expense, ExpenseBilling, ExpenseStatus } from "@/types/expenses";

const label = "grid gap-1 text-xs font-semibold";
const muted = "font-normal text-muted-foreground";
const choice = "flex h-10 items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold has-[:checked]:border-primary has-[:checked]:bg-primary/10 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:disabled]:opacity-50";

interface Props {
  expense?: Partial<Expense>;
  allowed: ExpenseBilling[];
  billing: ExpenseBilling;
  status: ExpenseStatus;
  onBilling: (b: ExpenseBilling) => void;
  onStatus: (s: ExpenseStatus) => void;
  lockStatus: boolean;
}

function DateInput({ name, text, value }: { name: string; text: string; value?: string | null }) {
  return (
    <label className={label}>
      <span className={muted}>{text}</span>
      <input name={name} type="date" required defaultValue={value ?? ""} className={dialogField} />
    </label>
  );
}

export function ExpenseScheduleFields({ expense, allowed, billing, status, onBilling, onStatus, lockStatus }: Props) {
  const postpaid = billing === "POSTPAID";
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-1 text-xs font-semibold">Tipo de pago</legend>
      {allowed.length > 1 ? (
        <div className={cn("grid gap-2", allowed.length === 3 ? "grid-cols-3" : "grid-cols-2")}>
          {allowed.map((value) => (
            <label key={value} className={choice}>
              <input type="radio" name="billing" value={value} checked={billing === value} disabled={lockStatus && status === "PENDING" && value !== "POSTPAID"} onChange={() => onBilling(value)} className="sr-only" />
              {EXPENSE_BILLINGS[value].label}
            </label>
          ))}
        </div>
      ) : (
        <>
          <input type="hidden" name="billing" value={billing} />
          <span className="text-sm font-bold">{EXPENSE_BILLINGS[billing].label}</span>
        </>
      )}
      <span className="text-xs text-muted-foreground">{EXPENSE_BILLINGS[billing].hint}</span>
      {billing !== "ONE_TIME" && (
        <div className="grid grid-cols-2 gap-2">
          <DateInput name="serviceFrom" text={postpaid ? "Periodo usado desde" : "Cubre desde"} value={expense?.serviceFrom} />
          <DateInput name="serviceTo" text={postpaid ? "Hasta" : "Hasta (vence)"} value={expense?.serviceTo} />
        </div>
      )}
      {billing !== "ONE_TIME" && (
        <div className="grid grid-cols-2 gap-2">
          <label className={label}>
            <span className={muted}>Se repite</span>
            <select name="repeatMonths" defaultValue={expense?.repeatMonths ? String(expense.repeatMonths) : ""} className={dialogField}>
              {EXPENSE_REPEATS.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
            </select>
          </label>
          {postpaid && <DateInput name="dueOn" text="Fecha límite de pago" value={expense?.dueOn} />}
        </div>
      )}
      {postpaid && (
        <div className="grid grid-cols-2 gap-2">
          {(["PENDING", "PAID"] as const).map((value) => (
            <label key={value} className={choice}>
              <input type="radio" name="status" value={value} checked={status === value} disabled={lockStatus} onChange={() => onStatus(value)} className="sr-only" />
              {value === "PENDING" ? "Pendiente de pago" : "Ya lo pagué"}
            </label>
          ))}
        </div>
      )}
      {postpaid && status === "PENDING" && <span className="text-xs text-muted-foreground">Queda en “Por pagar” con un monto aproximado. Cuando pagues, lo marcas como pagado con el monto real.</span>}
      {(!postpaid || lockStatus) && <input type="hidden" name="status" value={status} />}
    </fieldset>
  );
}
