import { updatePlanAction } from "@/actions/admin";
import type { AdminPlan } from "@/types/admin";
import { ActionDialog } from "./action-dialog";
import { PlanFields } from "./plans/plan-fields";

export function PlanEditor({ plan }: { plan: AdminPlan }) {
  return (
    <ActionDialog
      trigger="Actualizar"
      title={`Actualizar plan ${plan.name}`}
      description={`Corrige la versión vigente${plan.currentVersionCode ? ` (${plan.currentVersionCode})` : ""} sin crear otra: el cambio aplica a quienes están en ella, también al precio de su próxima renovación. Para un precio nuevo que respete a las tiendas actuales, usa "Nueva versión".`}
      confirm="Guardar cambios"
      reasonLabel="Motivo del cambio"
      action={updatePlanAction.bind(null, plan.id)}
    >
      <div className="grid max-h-[50vh] gap-3 overflow-y-auto pr-1">
        <PlanFields plan={plan} />
      </div>
    </ActionDialog>
  );
}
