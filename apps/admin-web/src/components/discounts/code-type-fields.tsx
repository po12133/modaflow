"use client";

import { useState } from "react";
import { dialogField } from "@/components/action-dialog";
import { CODE_TYPES } from "@/config/discounts";
import type { CodeType, DiscountCodeRow } from "@/types/discounts";
import type { AdminPlan } from "@/types/plans";
import { CommissionFields } from "./commission-fields";
import { DiscountTermsFields } from "./discount-terms-fields";
import { PlanCheckboxes } from "./plan-checkboxes";

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <label className="grid gap-1 text-sm font-semibold">
    {label}
    {children}
  </label>
);

export function CodeTypeFields({ plans, initial }: { plans: AdminPlan[]; initial?: DiscountCodeRow }) {
  const [type, setType] = useState<CodeType>(initial?.type ?? "DISCOUNT");
  const giftUnit = initial?.giftMonths ? "months" : initial?.giftDays ? "days" : type === "FREE_PLAN" ? "months" : "days";
  const giftAmount = initial?.giftMonths ?? initial?.giftDays ?? (type === "FREE_PLAN" ? 1 : 15);
  const info = CODE_TYPES.find((t) => t.value === type);
  return (
    <>
      <Field label="Tipo de código">
        {initial && <input type="hidden" name="type" value={type} />}
        <select
          name={initial ? undefined : "type"}
          value={type}
          disabled={Boolean(initial)}
          onChange={(e) => setType(e.target.value as CodeType)}
          className={dialogField}
        >
          {CODE_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </Field>
      <p className="-mt-1 text-xs text-muted-foreground">{info?.help}</p>
      {type === "DISCOUNT" ? (
        <>
          <DiscountTermsFields kind={initial?.kind ?? undefined} value={initial?.value ?? undefined} />
          <Field label="Pagos con descuento de cada tienda">
            <input
              name="maxPayments"
              type="number"
              min={1}
              max={120}
              placeholder="Vacío = todos los pagos"
              defaultValue={initial?.maxPayments ?? ""}
              className={dialogField}
            />
          </Field>
          <p className="-mt-1 text-xs text-muted-foreground">
            Cuántos pagos de cada tienda que canjea el código llevan el descuento. Con 3, sus próximos 3 pagos; vacío, todos sus pagos mientras siga suscrita.
          </p>
          <PlanCheckboxes plans={plans} selected={initial?.planIds} legend="Planes con descuento" help="Sin marcar ninguno = cualquier plan de pago." />
          <CommissionFields percent={initial?.commissionPercent} payee={initial?.commissionPayee} />
        </>
      ) : (
        <>
          {type === "FREE_PLAN" && (
            <Field label="Plan que se regala">
              <select name="giftPlanId" required defaultValue={initial?.giftPlanId ?? ""} className={dialogField}>
                <option value="" disabled>
                  Elige un plan
                </option>
                {plans
                  .filter((p) => !p.isTrial && p.isActive)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
              </select>
            </Field>
          )}
          <div className="grid grid-cols-2 gap-2">
            <Field label="Tiempo gratis">
              <input name="giftAmount" type="number" required min={1} max={365} defaultValue={giftAmount} className={dialogField} />
            </Field>
            <Field label="Unidad">
              <select name="giftUnit" defaultValue={giftUnit} disabled={type === "FREE_DAYS"} className={dialogField}>
                <option value="days">Días</option>
                <option value="months">Meses</option>
              </select>
            </Field>
          </div>
          <PlanCheckboxes
            plans={plans}
            includeTrial={type === "FREE_PLAN"}
            selected={initial?.planIds}
            legend="Solo para tiendas con estos planes"
            help="Plan que la tienda tiene al canjearlo. Sin marcar ninguno = cualquier plan."
          />
        </>
      )}
    </>
  );
}
