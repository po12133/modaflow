import "server-only";
import { api } from "@/lib/api";
import type { Entitlements } from "@/types";
import type { PlanDiscountOptions, DiscountsView, NotificationPage, PaymentInfo, PaymentRequest, SubscriptionPeriodRow } from "@modaflow/ui/types/billing";

export const getPaymentInfo = (target?: { plan?: string; request?: string }) => {
  const query = new URLSearchParams(Object.entries(target ?? {}).filter((e): e is [string, string] => Boolean(e[1]))).toString();
  return api<PaymentInfo>(`/subscription/payment-info${query ? `?${query}` : ""}`);
};

export const getPaymentRequests = () => api<PaymentRequest[]>("/subscription/payment-requests");

export const getPaymentRequest = (id: string) => api<PaymentRequest>(`/subscription/payment-requests/${encodeURIComponent(id)}`);

export const getSubscriptionPeriods = () => api<SubscriptionPeriodRow[]>("/subscription/periods");

export const getNotifications = (page = 1) => api<NotificationPage>(`/notifications?page=${page}`);

export const getDiscounts = () => api<DiscountsView>("/subscription/discounts");

export const getDiscountOptions = () => api<PlanDiscountOptions[]>("/subscription/discounts/options");

export const startCheckout = (planCode: string) =>
  api<{ tenantId: string; paymentId: string | null }>("/onboarding/checkout", { method: "POST", body: { planCode } });

export const getSubscription = () => api<Entitlements>("/subscription");
