import "server-only";
import { api } from "@/lib/api";
import type { DiscountsView, NotificationPage, PaymentInfo, PaymentRequest, SubscriptionPeriodRow } from "@modaflow/ui/types/billing";

export const getPaymentInfo = (target?: { plan?: string; request?: string }) => {
  const query = new URLSearchParams(Object.entries(target ?? {}).filter((e): e is [string, string] => Boolean(e[1]))).toString();
  return api<PaymentInfo>(`/subscription/payment-info${query ? `?${query}` : ""}`);
};

export const getPaymentRequests = () => api<PaymentRequest[]>("/subscription/payment-requests");

export const getPaymentRequest = (id: string) => api<PaymentRequest>(`/subscription/payment-requests/${encodeURIComponent(id)}`);

export const getSubscriptionPeriods = () => api<SubscriptionPeriodRow[]>("/subscription/periods");

export const getNotifications = (page = 1) => api<NotificationPage>(`/notifications?page=${page}`);

export const getDiscounts = () => api<DiscountsView>("/subscription/discounts");
