import type { Metadata } from "next";
import { CodeDialog } from "@/components/discounts/code-dialog";
import { CodeUsageList } from "@/components/discounts/code-usage-list";
import { CodesTable } from "@/components/discounts/codes-table";
import { DiscountsSection } from "@/components/discounts/discounts-section";
import { PromotionDialog } from "@/components/discounts/promotion-dialog";
import { PromotionsList } from "@/components/discounts/promotions-list";
import { ReferralSettings } from "@/components/discounts/referral-settings";
import { getMe } from "@/lib/dal";
import { todayInLaPaz } from "@/lib/expense-receipt";
import { getAdminPlans, getPlatformSettings } from "@/services/admin";
import { getCodeUsage, getDiscountCodes, getPromotions } from "@/services/discounts";

export const metadata: Metadata = { title: "Descuentos" };

export const instant = false;

export default async function DiscountsPage() {
  const [me, codes, usage, promotions, settings, plans] = await Promise.all([
    getMe(),
    getDiscountCodes(),
    getCodeUsage(),
    getPromotions(),
    getPlatformSettings(),
    getAdminPlans(),
  ]);
  const canEdit = me?.role === "SUPERADMIN";
  const today = todayInLaPaz();
  return (
    <div className="grid gap-4">
      <h1 className="text-2xl font-extrabold tracking-tight">Descuentos</h1>
      <p className="text-sm text-muted-foreground">
        Los descuentos no se suman: en cada pago se aplica el mayor entre la promoción del plan, el código y la invitación. Un pago nunca baja de Bs 1. Con
        descuento, la tienda ve el QR de descuentos para pagar el monto rebajado.
      </p>
      <div className="grid gap-4 lg:grid-cols-[1fr_380px] lg:items-start">
        <DiscountsSection title="Códigos" action={canEdit && <CodeDialog plans={plans} today={today} />}>
          <CodesTable codes={codes} canEdit={canEdit} plans={plans} today={today} />
        </DiscountsSection>
        <ReferralSettings s={settings} canEdit={canEdit} />
      </div>
      <DiscountsSection title="Promociones" action={canEdit && <PromotionDialog plans={plans} today={today} />}>
        <PromotionsList rows={promotions} today={today} canEdit={canEdit} plans={plans} />
      </DiscountsSection>
      <DiscountsSection title="Códigos usados">
        <CodeUsageList rows={usage} />
      </DiscountsSection>
    </div>
  );
}
