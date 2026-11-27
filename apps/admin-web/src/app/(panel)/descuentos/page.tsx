import type { Metadata } from "next";
import { CodeDialog } from "@/components/discounts/code-dialog";
import { CodesTable } from "@/components/discounts/codes-table";
import { ReferralSettings } from "@/components/discounts/referral-settings";
import { ReferralsList } from "@/components/discounts/referrals-list";
import { getMe } from "@/lib/dal";
import { todayInLaPaz } from "@/lib/expense-receipt";
import { getAdminPlans, getPlatformSettings } from "@/services/admin";
import { getDiscountCodes, getReferrals } from "@/services/discounts";

export const metadata: Metadata = { title: "Descuentos" };

export const instant = false;

export default async function DiscountsPage() {
  const [me, codes, referrals, settings, plans] = await Promise.all([getMe(), getDiscountCodes(), getReferrals(), getPlatformSettings(), getAdminPlans()]);
  const canEdit = me?.role === "SUPERADMIN";
  return (
    <div className="grid gap-4">
      <h1 className="text-2xl font-extrabold tracking-tight">Descuentos</h1>
      <p className="text-sm text-muted-foreground">
        Los descuentos no se suman: en cada pago se aplica el mayor entre el descuento programado de la versión (se programa en Planes), el código y la
        invitación. Un pago nunca baja de Bs 1. Con descuento, la tienda ve el QR general para pagar el monto rebajado.
      </p>
      <div className="grid gap-4 lg:grid-cols-[1fr_380px] lg:items-start">
        <section className="grid gap-3 rounded-2xl border bg-card p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold">Códigos de descuento</h2>
            {canEdit && <CodeDialog plans={plans} today={todayInLaPaz()} />}
          </div>
          <CodesTable codes={codes} canEdit={canEdit} />
        </section>
        <ReferralSettings s={settings} canEdit={canEdit} />
      </div>
      <section className="grid gap-3 rounded-2xl border bg-card p-4 shadow-sm">
        <h2 className="text-lg font-extrabold">Tiendas invitadas</h2>
        <ReferralsList rows={referrals} />
      </section>
    </div>
  );
}
