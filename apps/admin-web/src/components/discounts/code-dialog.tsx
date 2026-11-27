import { createDiscountCodeAction, updateDiscountCodeAction } from "@/actions/discounts";
import { ActionDialog, dialogField } from "@/components/action-dialog";
import type { DiscountCodeRow } from "@/types/discounts";
import type { AdminPlan } from "@/types/plans";
import { CodeTypeFields } from "./code-type-fields";

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <label className="grid gap-1 text-sm font-semibold">
    {label}
    {children}
  </label>
);

export function CodeDialog({ plans, today, code }: { plans: AdminPlan[]; today: string; code?: DiscountCodeRow }) {
  return (
    <ActionDialog
      trigger={code ? "Editar" : "Nuevo código"}
      title={code ? `Editar ${code.code}` : "Nuevo código"}
      description={
        code
          ? "Las tiendas que ya lo canjearon conservan las condiciones con que lo canjearon; los cambios valen para los canjes nuevos. El texto y el tipo del código no se pueden cambiar."
          : "Cada tienda puede canjearlo una vez desde su página de Suscripción."
      }
      confirm={code ? "Guardar cambios" : "Crear código"}
      requireReason={false}
      action={code ? updateDiscountCodeAction.bind(null, code.id) : createDiscountCodeAction}
    >
      <div className="grid max-h-[60vh] gap-3 overflow-y-auto pr-1">
        <Field label="Código">
          <input
            name="code"
            required
            minLength={3}
            maxLength={30}
            readOnly={Boolean(code)}
            defaultValue={code?.code}
            placeholder="VERANO26"
            className={`${dialogField} uppercase read-only:bg-muted`}
          />
        </Field>
        <Field label="Descripción interna (opcional)">
          <input name="description" maxLength={120} defaultValue={code?.description ?? ""} placeholder="Campaña de Instagram" className={dialogField} />
        </Field>
        <CodeTypeFields plans={plans} initial={code} />
        <Field label="Máximo de tiendas que pueden usarlo">
          <input
            name="maxRedemptions"
            type="number"
            min={1}
            defaultValue={code?.maxRedemptions ?? ""}
            placeholder="Vacío = sin límite"
            className={dialogField}
          />
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Válido desde">
            <input name="startsOn" type="date" defaultValue={code?.startsOn ?? ""} className={dialogField} />
          </Field>
          <Field label="Válido hasta">
            <input name="endsOn" type="date" min={today} defaultValue={code?.endsOn ?? ""} className={dialogField} />
          </Field>
        </div>
        <p className="text-xs text-muted-foreground">
          Las fechas limitan cuándo se puede canjear. Quien ya lo canjeó conserva su beneficio aunque el código venza o lo desactives.
        </p>
      </div>
    </ActionDialog>
  );
}
