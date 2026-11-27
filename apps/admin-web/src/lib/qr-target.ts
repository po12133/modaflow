import { SETTINGS_QR_SLOTS, type QrTarget, type SettingsQrSlot } from "@/config/payment-qrs";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isQrSlot(value: string): value is SettingsQrSlot {
  return (SETTINGS_QR_SLOTS as readonly string[]).includes(value);
}

export function validQrTarget(target: unknown): target is QrTarget {
  if (typeof target !== "object" || target === null) return false;
  if ("version" in target) return typeof target.version === "string" && UUID.test(target.version);
  return "slot" in target && typeof target.slot === "string" && isQrSlot(target.slot);
}

export function qrApiPath(target: QrTarget): string {
  return "version" in target ? `/admin/settings/plan-qrs/${target.version}` : `/admin/settings/payment-qr/${target.slot}`;
}

export function qrUploadQuery(target: QrTarget): string {
  return "version" in target ? `version=${target.version}` : `slot=${target.slot}`;
}
