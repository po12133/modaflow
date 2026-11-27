import { createPromotionAction, updatePromotionAction } from "@/actions/discounts";
import { ActionDialog, dialogField } from "@/components/action-dialog";
import type { PromotionRow } from "@/types/discounts";
import type { AdminPlan } from "@/types/plans";
import { DiscountTermsFields } from "./discount-terms-fields";
import { PlanCheckboxes } from "./plan-checkboxes";

interface Props {
  plans: AdminPlan[];
  today: string;
  promotion?: PromotionRow;
}

export function PromotionDialog({ plans, today, promotion: p }: Props) {
  return (
    <ActionDialog
      trigger={p ? "Editar" : "Nueva promoción"}
      title={p ? `Editar "${p.label}"` : "Nueva promoción"}
      description={
        p
          ? "Los cambios valen para todos sus planes y para los pagos que se creen desde ahora; las solicitudes ya creadas conservan su monto."
          : "Rebaja el precio de los planes elegidos entre dos fechas. Cada tienda la puede usar una sola vez, en uno de esos planes: si la usa en Básico, ya no la tiene para Pro ni para sus renovaciones. Las tiendas que conservan un precio anterior no la reciben."
      }
      confirm={p ? "Guardar cambios" : "Crear promoción"}
      requireReason={false}
      action={p ? updatePromotionAction.bind(null, p.id) : createPromotionAction}
    >
      <div className="grid max-h-[60vh] gap-3 overflow-y-auto pr-1">
        <label className="grid gap-1 text-sm font-semibold">
          Nombre que ven las tiendas
          <input name="label" required minLength={3} maxLength={80} defaultValue={p?.label} placeholder="Promo de verano" className={dialogField} />
        </label>
        <DiscountTermsFields kind={p?.kind} value={p?.value} />
        {!p && <PlanCheckboxes plans={plans} legend="Planes" help="Marca uno o más planes de pago." />}
        <div className="grid grid-cols-2 gap-2">
          <label className="grid gap-1 text-sm font-semibold">
            Desde
            <input name="startsOn" type="date" required min={p ? undefined : today} defaultValue={p?.startsOn ?? today} className={dialogField} />
          </label>
          <label className="grid gap-1 text-sm font-semibold">
            Hasta (incluido)
            <input name="endsOn" type="date" required min={today} defaultValue={p?.endsOn} className={dialogField} />
          </label>
        </div>
      </div>
    </ActionDialog>
  );
}
