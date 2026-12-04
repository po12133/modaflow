import type { UsagePeriod } from "@/types/account";

export const AI_PERIOD_SUFFIX: Record<UsagePeriod, string> = { TOTAL: " en total", MONTHLY: "", DAILY: " al día" };

export const AI_PERIOD_RENEWAL: Record<UsagePeriod, string> = {
  TOTAL: "Total de la prueba",
  MONTHLY: "Se renuevan cada mes",
  DAILY: "Se renuevan cada día",
};
