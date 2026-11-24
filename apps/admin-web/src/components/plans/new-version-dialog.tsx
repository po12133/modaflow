import { newPlanVersionAction } from "@/actions/plan-versions";
import { ActionDialog } from "@/components/action-dialog";
import type { AdminPlan } from "@/types/admin";
import { KeepPriceFields } from "./keep-price-fields";
import { PlanFields } from "./plan-fields";

export function NewVersionDialog({ plan, noticeDays }: { plan: AdminPlan; noticeDays: number }) {
  return (
    <ActionDialog
      trigger="Nueva versión"
      title={`Nueva versión de ${plan.name}`}
      description={`Publica nuevas condiciones para quienes contraten desde ahora. ${plan.currentVersionCode ?? "La versión actual"} queda para las tiendas que ya la tienen, según lo que elijas abajo.`}
      confirm="Publicar versión"
      reasonLabel="Motivo del cambio"
      action={newPlanVersionAction.bind(null, plan.id)}
    >
      <div className="grid max-h-[55vh] gap-3 overflow-y-auto pr-1">
        <PlanFields plan={plan} />
        <KeepPriceFields name="keepPrevious" noticeDays={noticeDays} />
      </div>
    </ActionDialog>
  );
}
