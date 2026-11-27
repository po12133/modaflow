import { createDiscountCodeAction } from "@/actions/discounts";
import { ActionDialog, dialogField } from "@/components/action-dialog";
import type { AdminPlan } from "@/types/admin";
import { DiscountTermsFields } from "./discount-terms-fields";

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <label className="grid gap-1 text-sm font-semibold">
    {label}
    {children}
  </label>
);

export function CodeDialog({ plans, today }: { plans: AdminPlan[]; today: string }) {
  return (
    <ActionDialog
      trigger="Nuevo código"
      title="Nuevo código de descuento"
      description="Cada tienda puede canjearlo una vez desde su página de Suscripción. Si además hay un descuento programado, se aplica el mayor."
      confirm="Crear código"
      requireReason={false}
      action={createDiscountCodeAction}
    >
      <div className="grid max-h-[55vh] gap-3 overflow-y-auto pr-1">
        <Field label="Código">
          <input name="code" required minLength={3} maxLength={30} placeholder="VERANO26" className={`${dialogField} uppercase`} />
        </Field>
        <Field label="Descripción interna (opcional)">
          <input name="description" maxLength={120} placeholder="Campaña de Instagram" className={dialogField} />
        </Field>
        <DiscountTermsFields />
        <Field label="Pagos con descuento por tienda">
          <input name="maxPayments" type="number" min={1} max={120} placeholder="Vacío = todos los pagos" className={dialogField} />
        </Field>
        <Field label="Plan">
          <select name="planId" defaultValue="" className={dialogField}>
            <option value="">Cualquier plan de pago</option>
            {plans
              .filter((p) => !p.isTrial)
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
          </select>
        </Field>
        <Field label="Máximo de tiendas que pueden usarlo">
          <input name="maxRedemptions" type="number" min={1} placeholder="Vacío = sin límite" className={dialogField} />
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Válido desde">
            <input name="startsOn" type="date" className={dialogField} />
          </Field>
          <Field label="Válido hasta">
            <input name="endsOn" type="date" min={today} className={dialogField} />
          </Field>
        </div>
        <p className="text-xs text-muted-foreground">
          Las fechas limitan cuándo se puede canjear. Quien ya lo canjeó conserva sus pagos con descuento aunque el código venza o lo desactives.
        </p>
      </div>
    </ActionDialog>
  );
}
