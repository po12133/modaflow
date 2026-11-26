import { createPlanDiscountAction } from "@/actions/discounts";
import { ActionDialog, dialogField } from "@/components/action-dialog";
import { DiscountTermsFields } from "@/components/discounts/discount-terms-fields";

export function PlanDiscountDialog({ planId, versionId, code, today }: { planId: string; versionId: string; code: string; today: string }) {
  return (
    <ActionDialog
      trigger="Descuento"
      title={`Descuento programado en ${code}`}
      description="Rebaja el precio de esta versión entre dos fechas para quienes paguen en ese tiempo, también en renovaciones. Las tiendas que conservan un precio anterior no lo reciben. Si la tienda tiene además un código, se aplica el descuento mayor."
      confirm="Programar descuento"
      requireReason={false}
      action={createPlanDiscountAction.bind(null, planId, versionId)}
    >
      <label className="grid gap-1 text-sm font-semibold">
        Nombre que ven las tiendas
        <input name="label" required minLength={3} maxLength={80} placeholder="Promo de verano" className={dialogField} />
      </label>
      <DiscountTermsFields />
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
    </ActionDialog>
  );
}
