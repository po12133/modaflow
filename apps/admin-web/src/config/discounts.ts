import type { CodeType, UsageKind } from "@/types/discounts";

export const CODE_TYPES: { value: CodeType; label: string; help: string }[] = [
  { value: "DISCOUNT", label: "Descuento", help: "Rebaja el precio de los pagos de la tienda (porcentaje o monto fijo)." },
  { value: "FREE_DAYS", label: "Días gratis", help: "Suma días gratis al plan que la tienda ya tiene (alarga su prueba o su plan pagado)." },
  {
    value: "FREE_PLAN",
    label: "Plan gratis",
    help: "Regala días o meses de un plan. En prueba o con el plan vencido, empieza al instante; con un plan pagado vigente, empieza cuando éste vence.",
  },
];

export const CODE_TYPE_LABELS: Record<CodeType, string> = Object.fromEntries(CODE_TYPES.map((t) => [t.value, t.label])) as Record<CodeType, string>;

export const USAGE_KIND_LABELS: Record<UsageKind, string> = {
  DISCOUNT: "Descuento",
  REFERRAL: "Invitación",
  GIFT: "Tiempo gratis",
};
