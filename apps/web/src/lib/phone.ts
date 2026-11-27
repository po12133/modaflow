import { DEFAULT_PHONE_COUNTRY, PHONE_COUNTRIES, type PhoneCountry } from "@/config/phone-countries";

/** Same normalization as the API: Bolivian 8-digit mobiles get +591. */
export function normalizeWhatsapp(input: string): string | null {
  const trimmed = input.trim();
  if (!/^\+?[\d\s\-().]+$/.test(trimmed)) return null;
  const digits = trimmed.replace(/\D/g, "");
  if (!trimmed.startsWith("+")) {
    if (/^[67]\d{7}$/.test(digits)) return `+591${digits}`;
    if (/^591[67]\d{7}$/.test(digits)) return `+${digits}`;
    return null;
  }
  return /^[1-9]\d{7,14}$/.test(digits) ? `+${digits}` : null;
}

export function findPhoneCountry(dialCode: string | undefined): PhoneCountry {
  return PHONE_COUNTRIES.find((c) => c.dialCode === dialCode) ?? DEFAULT_PHONE_COUNTRY;
}

/** Joins the chosen country code and the local number into E.164, or null when invalid. */
export function composePhone(dialCode: string | undefined, local: string): string | null {
  const trimmed = local.trim();
  if (trimmed.startsWith("+")) return normalizeWhatsapp(trimmed);
  const digits = trimmed.replace(/[\s\-().]/g, "");
  if (!/^\d+$/.test(digits)) return null;
  const country = findPhoneCountry(dialCode);
  const national = digits.startsWith(country.dialCode) && digits.length > 8 ? digits.slice(country.dialCode.length) : digits;
  return normalizeWhatsapp(`+${country.dialCode}${national}`);
}

/** Splits a stored E.164 number into a known country and its local part. */
export function splitPhone(e164: string | null | undefined): { dialCode: string; local: string } {
  const value = (e164 ?? "").trim();
  const country = PHONE_COUNTRIES.find((c) => value.startsWith(`+${c.dialCode}`));
  if (country) return { dialCode: country.dialCode, local: value.slice(country.dialCode.length + 1) };
  return { dialCode: DEFAULT_PHONE_COUNTRY.dialCode, local: value };
}
