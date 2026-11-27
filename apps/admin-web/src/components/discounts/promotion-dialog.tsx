import { createPromotionAction } from "@/actions/discounts";
import { ActionDialog, dialogField } from "@/components/action-dialog";
import type { AdminPlan } from "@/types/plans";
import { DiscountTermsFields } from "./discount-terms-fields";
import { PlanCheckboxes } from "./plan-checkboxes";

export function PromotionDialog({ plans, today }: { plans: AdminPlan[]; today: string }) {
  return (
    <ActionDialog
      trigger="Nueva promoción"
      title="Nueva promoción"
      description="Rebaja el precio de los planes elegidos entre dos fechas para todas las tiendas que paguen en ese tiempo, también en renovaciones. Las tiendas que conservan un precio anterior no la reciben."
      confirm="Crear promoción"
      requireReason={false}
      action={createPromotionAction}
    >
      <div className="grid max-h-[60vh] gap-3 overflow-y-auto pr-1">
        <label className="grid gap-1 text-sm font-semibold">
          Nombre que ven las tiendas
          <input name="label" required minLength={3} maxLength={80} placeholder="Promo de verano" className={dialogField} />
        </label>
        <DiscountTermsFields />
        <PlanCheckboxes plans={plans} legend="Planes" help="Marca uno o más planes de pago." />
        <div className="grid grid-cols-2 gap-2">
          <label className="grid gap-1 text-sm font-semibold">
            Desde
            <input name="startsOn" type="date" required min={today} defaultValue={today} className={dialogField} />
          </label>
          <label className="grid gap-1 text-sm font-semibold">
            Hasta (incluido)
            <input name="endsOn" type="date" required min={today} className={dialogField} />
          </label>
        </div>
      </div>
    </ActionDialog>
  );
}
