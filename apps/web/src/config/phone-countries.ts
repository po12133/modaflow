export interface PhoneCountry {
  iso: "BO";
  name: string;
  dialCode: string;
  placeholder: string;
}

export const PHONE_COUNTRIES: readonly PhoneCountry[] = [{ iso: "BO", name: "Bolivia", dialCode: "591", placeholder: "71234567" }];

export const DEFAULT_PHONE_COUNTRY = PHONE_COUNTRIES[0];
