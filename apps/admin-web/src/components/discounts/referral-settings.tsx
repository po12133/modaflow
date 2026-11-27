import { dialogField } from "@/components/action-dialog";
import { SettingsForm } from "@/components/settings-form";
import type { ReferralSettings as Settings } from "@/types/discounts";
import { DiscountTermsFields } from "./discount-terms-fields";

export function ReferralSettings({ s, canEdit }: { s: Settings; canEdit: boolean }) {
  return (
    <SettingsForm section="referrals" disabled={!canEdit}>
      <b>Códigos de referidos</b>
      <p className="text-xs text-muted-foreground">
        Cada tienda tiene su propio código para invitar a otras, sin límite de tiendas invitadas. La tienda invitada lo canjea antes de su primer pago y recibe
        el descuento. Cuando paga su primer plan, la tienda que la invitó recibe los días gratis en su plan, solo si tiene un plan pagado (activo o vencido): en
        la prueba gratis no se suman.
      </p>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="referralEnabled" defaultChecked={s.referralEnabled} className="size-5 accent-primary" />
        Programa activo
      </label>
      <DiscountTermsFields kindName="referralDiscountKind" valueName="referralDiscountValue" kind={s.referralDiscountKind} value={s.referralDiscountValue} />
      <div className="grid grid-cols-2 gap-2">
        <label className="grid gap-1 text-sm font-semibold">
          Pagos con descuento (tienda invitada)
          <input name="referralPayments" type="number" min={1} max={24} defaultValue={s.referralPayments} className={dialogField} />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Días gratis para quien invita
          <input name="referralRewardDays" type="number" min={0} max={365} defaultValue={s.referralRewardDays} className={dialogField} />
        </label>
      </div>
      <p className="text-xs text-muted-foreground">
        &quot;Pagos con descuento&quot; es cuántos pagos de la tienda invitada llevan el descuento: con 1, solo su primer pago; desde el siguiente paga el
        precio normal.
      </p>
    </SettingsForm>
  );
}
