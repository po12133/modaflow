import { SETTINGS_QR_SLOTS, type QrTarget, type SettingsQrSlot } from "@/config/payment-qrs";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isQrSlot(value: string): value is SettingsQrSlot {
  return (SETTINGS_QR_SLOTS as readonly string[]).includes(value);
}

export function validQrTarget(target: QrTarget): boolean {
  return "version" in target ? UUID.test(target.version) : isQrSlot(target.slot);
}

export function qrApiPath(target: QrTarget): string {
  return "version" in target ? `/admin/settings/plan-qrs/${target.version}` : `/admin/settings/payment-qr/${target.slot}`;
}

export function qrUploadQuery(target: QrTarget): string {
  return "version" in target ? `version=${target.version}` : `slot=${target.slot}`;
}
