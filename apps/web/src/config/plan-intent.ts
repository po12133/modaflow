export const PLAN_INTENT_COOKIE = "mf_plan_intent";
export const CONTINUE_PURCHASE_PATH = "/comprar/continuar";

export const planIntentCookie = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production" && process.env.COOKIE_SECURE !== "false",
  path: "/",
  maxAge: 60 * 60 * 24,
};

export const buyPlanPath = (code: string) => `/comprar/${encodeURIComponent(code)}`;
