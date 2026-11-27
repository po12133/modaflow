export const SAME_AS_PRIMARY = "SAME";
export const PLATFORM_PRIMARY = "#5B3DF5";
export const PLATFORM_SECONDARY = "#F24B8A";

/** Picker value for a saved primary color: the platform color shows as "ModaFlow colors" (""). */
export function primaryChoice(saved: string | undefined): string {
  const upper = (saved ?? "").toUpperCase();
  return upper === PLATFORM_PRIMARY ? "" : upper;
}

/** Picker value for a saved secondary color: equal to the primary shows as "same", the platform color as "". */
export function secondaryChoice(saved: string | undefined, primary: string | undefined): string {
  const upper = (saved ?? "").toUpperCase();
  if (!upper || upper === PLATFORM_SECONDARY) return "";
  return upper === (primary ?? "").toUpperCase() ? SAME_AS_PRIMARY : upper;
}

/** Hex sent to the API for the secondary choice ("" lets the API use the platform color). */
export function secondaryValue(choice: string, primary: string): string {
  if (choice !== SAME_AS_PRIMARY) return choice;
  return primary || PLATFORM_PRIMARY;
}
