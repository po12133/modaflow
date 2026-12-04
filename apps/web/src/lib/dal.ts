import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { ApiError, api } from "./api";
import { panelAccess, restrictedHome, type PanelAccess } from "./panel-access";
import type { AiUsage, Category, DemoAccess, Entitlements, Me, Plan, ProductDetail, Store } from "@/types";

/**
 * Data access layer: every read goes through the API with the user's session,
 * and the API re-checks authentication and tenant membership. Results are
 * deduplicated per request with React `cache`.
 */

export const getMe = cache(async (): Promise<Me | null> => {
  try {
    return await api<Me>("/auth/me");
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
});

/** Authenticated user (verified or not) or redirect to /login. */
export async function requireSession(): Promise<Me> {
  const me = await getMe();
  if (!me) redirect("/login");
  return me;
}

/** Authenticated user with a verified email; otherwise sends them to verify it. */
export async function requireUser(): Promise<Me> {
  const me = await requireSession();
  if (!me.user.emailVerified) redirect("/verificar-correo");
  return me;
}

export const homeFor = (me: Me) => (!me.user.emailVerified ? "/verificar-correo" : me.needsOnboarding ? "/onboarding" : "/dashboard");

export interface AccountContext {
  me: Me & { membership: NonNullable<Me["membership"]> };
  store: Store | null;
  subscription: Entitlements;
  access: PanelAccess;
}

export interface DashboardContext {
  me: AccountContext["me"];
  store: Store;
  subscription: Entitlements;
}

/** Business, subscription and what part of the panel it may use; sends users without a business to onboarding. */
export const getAccountContext = cache(async (): Promise<AccountContext> => {
  const me = await requireUser();
  if (me.needsOnboarding || !me.membership) redirect("/onboarding");
  const [subscription, store] = await Promise.all([
    api<Entitlements>("/subscription"),
    me.membership.hasStore ? api<Store>("/stores/current").catch(() => null) : null,
  ]);
  const access = panelAccess(subscription.status, me.membership.hasStore);
  return { me: { ...me, membership: me.membership }, store, subscription, access };
});

/** Everything the full subscriber panel needs; restricted businesses are sent to the sections they may use. */
export const getDashboardContext = cache(async (): Promise<DashboardContext> => {
  const { me, store, subscription, access } = await getAccountContext();
  if (access === "SETUP") redirect("/onboarding");
  if (access !== "FULL") redirect(restrictedHome(access));
  return { me, store: store ?? (await api<Store>("/stores/current")), subscription };
});

export const getPlans = cache(() => api<Plan[]>("/plans", { auth: false }));

export const getCategories = cache(() => api<Category[]>("/categories"));

export const getAiUsage = cache(() => api<AiUsage>("/ai/usage"));

/** Product detail or null when it does not exist / belongs to another store. */
export const getProduct = cache(async (id: string): Promise<ProductDetail | null> => {
  try {
    return await api<ProductDetail>(`/products/${encodeURIComponent(id)}`);
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) return null;
    throw error;
  }
});

export const getGoogleEnabled = cache(async (): Promise<boolean> => {
  try {
    return (await api<{ enabled: boolean }>("/auth/google", { auth: false })).enabled;
  } catch {
    return false;
  }
});

export const getDemoAccess = cache(async (): Promise<DemoAccess> => {
  try {
    return await api<DemoAccess>("/auth/demo", { auth: false });
  } catch {
    return { available: false, catalogSlug: null };
  }
});
