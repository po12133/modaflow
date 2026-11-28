import { BRAND_NAME } from "@modaflow/ui/config/brand";
import type { DiscountGrant, DiscountsView } from "@modaflow/ui/types/billing";
import { GiftList } from "./gift-list";
import { RedeemCodeForm } from "./redeem-code-form";
import { RemoveDiscountButton } from "./remove-discount-button";
import { ReferralShare } from "./referral-share";

const left = (g: DiscountGrant) =>
  g.paymentsLeft === null ? "en todos tus pagos" : g.paymentsLeft === 1 ? "en tu próximo pago" : `en tus próximos ${g.paymentsLeft} pagos`;
const payments = (n: number) => (n === 1 ? "su primer pago" : `sus primeros ${n} pagos`);

export function DiscountsCard({ view, isOwner }: { view: DiscountsView; isOwner: boolean }) {
  const { referral, grants, canUseReferral } = view;
  const hint = canUseReferral
    ? "Sirve un código de descuento, de días gratis o el código de invitación de otra tienda."
    : "Escribe un código de descuento o de días gratis de ModaFlow.";
  return (
    <section aria-labelledby="discounts-title" className="grid gap-4 rounded-2xl border bg-card p-4 shadow-sm lg:grid-cols-2">
      <div className="grid content-start gap-3">
        <h2 id="discounts-title" className="text-lg font-extrabold">
          Descuentos
        </h2>
        {grants.length > 0 ? (
          <ul className="grid gap-2">
            {grants.map((g) => (
              <li key={g.id} className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5 rounded-xl bg-success/10 px-3 py-2 text-sm">
                <span className="min-w-48 flex-1">
                  <b>{g.label}</b>: −{g.terms} {left(g)}
                  {g.planNames.length > 0 ? ` en ${g.planNames.length === 1 ? "el plan" : "los planes"} ${g.planNames.join(", ")}` : ""}.
                </span>
                {isOwner && g.source === "CODE" && g.usedPayments === 0 && <RemoveDiscountButton id={g.id} />}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">No tienes descuentos activos.</p>
        )}
        <GiftList gifts={view.gifts} />
        <p className="text-xs text-muted-foreground">
          Los descuentos no se suman: en cada pago se aplica el mayor. Si ya tienes un pago pendiente, cancélalo y vuelve a crearlo para aplicar un código
          nuevo.
        </p>
        {isOwner && <RedeemCodeForm hint={hint} />}
      </div>
      {referral && (
        <div className="grid content-start gap-3 rounded-xl bg-muted/60 p-4">
          <h3 className="font-extrabold">Invita a otras tiendas</h3>
          <p className="text-sm">
            Comparte tu código. La tienda que lo use tiene −{referral.discount} en {payments(referral.payments)}
            {referral.rewardDays > 0 ? ` y tú ganas ${referral.rewardDays} días gratis en tu plan cuando pague el suyo.` : "."}
            {referral.rewardDays > 0 &&
              referral.rewardNeedsPaidPlan &&
              " Los días gratis son para planes pagados: mientras estés en la prueba gratis no se suman."}
          </p>
          <ReferralShare
            code={referral.code}
            message={`Te invito a ${BRAND_NAME}: usa mi código ${referral.code} en Suscripción y obtén −${referral.discount} en tu plan.`}
          />
          <p className="text-xs text-muted-foreground">
            {referral.invited === 1 ? "1 tienda usó tu código" : `${referral.invited} tiendas usaron tu código`} · {referral.rewarded} ya pagaron su plan.
          </p>
        </div>
      )}
    </section>
  );
}
