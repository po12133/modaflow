import type { PlatformSettingsView } from "@/types/admin";

export const SETTINGS_QR_SLOTS = ["general", "discounts", "plan-change"] as const;
export type SettingsQrSlot = (typeof SETTINGS_QR_SLOTS)[number];

export type QrTarget = { version: string } | { slot: SettingsQrSlot };

export interface SettingsQr {
  slot: SettingsQrSlot;
  title: string;
  description: string;
  url: (s: PlatformSettingsView) => string | null;
  expiresOn: (s: PlatformSettingsView) => string | null;
}

export const SETTINGS_QRS: SettingsQr[] = [
  {
    slot: "discounts",
    title: "QR de descuentos",
    description:
      "Monto libre. Se muestra en los pagos con descuento (códigos, invitaciones y promociones), porque el importe no coincide con el QR de la versión.",
    url: (s) => s.discountQrImageUrl,
    expiresOn: (s) => s.discountQrExpiresOn,
  },
  {
    slot: "plan-change",
    title: "QR de cambios de plan",
    description: "Monto libre. Se muestra al subir de plan (se paga la diferencia) y al pagar por adelantado una bajada de plan.",
    url: (s) => s.planChangeQrImageUrl,
    expiresOn: (s) => s.planChangeQrExpiresOn,
  },
  {
    slot: "general",
    title: "QR general",
    description: "Monto libre. Se usa en cualquier otro caso: versiones sin QR propio o cuando alguno de los QR anteriores falta o venció.",
    url: (s) => s.qrImageUrl,
    expiresOn: (s) => s.qrExpiresOn,
  },
];
