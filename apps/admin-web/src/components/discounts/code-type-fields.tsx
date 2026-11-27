"use client";

import { useState } from "react";
import { dialogField } from "@/components/action-dialog";
import { CODE_TYPES } from "@/config/discounts";
import type { CodeType } from "@/types/discounts";
import type { AdminPlan } from "@/types/plans";
import { DiscountTermsFields } from "./discount-terms-fields";
import { PlanCheckboxes } from "./plan-checkboxes";

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <label className="grid gap-1 text-sm font-semibold">
    {label}
    {children}
  </label>
);

export function CodeTypeFields({ plans }: { plans: AdminPlan[] }) {
  const [type, setType] = useState<CodeType>("DISCOUNT");
  const info = CODE_TYPES.find((t) => t.value === type);
  return (
    <>
      <Field label="Tipo de código">
        <select name="type" value={type} onChange={(e) => setType(e.target.value as CodeType)} className={dialogField}>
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
          <DiscountTermsFields />
          <Field label="Pagos con descuento por tienda">
            <input name="maxPayments" type="number" min={1} max={120} placeholder="Vacío = todos los pagos" className={dialogField} />
          </Field>
          <PlanCheckboxes plans={plans} legend="Planes con descuento" help="Sin marcar ninguno = cualquier plan de pago." />
        </>
      ) : (
        <>
          {type === "FREE_PLAN" && (
            <Field label="Plan que se regala">
              <select name="giftPlanId" required defaultValue="" className={dialogField}>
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
              <input name="giftAmount" type="number" required min={1} max={365} defaultValue={type === "FREE_PLAN" ? 1 : 15} className={dialogField} />
            </Field>
            <Field label="Unidad">
              <select name="giftUnit" defaultValue={type === "FREE_PLAN" ? "months" : "days"} disabled={type === "FREE_DAYS"} className={dialogField}>
                <option value="days">Días</option>
                <option value="months">Meses</option>
              </select>
            </Field>
          </div>
          <PlanCheckboxes
            plans={plans}
            includeTrial
            legend="Solo para tiendas con estos planes"
            help="Plan que la tienda tiene al canjearlo. Sin marcar ninguno = cualquier plan."
          />
        </>
      )}
    </>
  );
}
