import { initializeApp, getApp, getApps } from "firebase/app";
import { deleteToken, getMessaging, getToken, isSupported } from "firebase/messaging";
import type { PushClientConfig } from "@/types/push";

const WORKER_URL = "/firebase-messaging-sw.js";
const APP_NAME = "modaflow-push";

export async function pushSupported(): Promise<boolean> {
  return typeof window !== "undefined" && "Notification" in window && "serviceWorker" in navigator && (await isSupported().catch(() => false));
}

function messaging(config: PushClientConfig) {
  const app = getApps().some((a) => a.name === APP_NAME) ? getApp(APP_NAME) : initializeApp(config, APP_NAME);
  return getMessaging(app);
}

async function workerRegistration(): Promise<ServiceWorkerRegistration> {
  await navigator.serviceWorker.register(WORKER_URL);
  return navigator.serviceWorker.ready;
}

export async function subscribeToPush(config: PushClientConfig): Promise<string> {
  const permission = await Notification.requestPermission();
  if (permission !== "granted") throw new Error(permission);
  return getToken(messaging(config), { vapidKey: config.vapidKey, serviceWorkerRegistration: await workerRegistration() });
}

export async function currentPushToken(config: PushClientConfig): Promise<string | null> {
  if (Notification.permission !== "granted") return null;
  const registration = await navigator.serviceWorker.getRegistration(WORKER_URL);
  if (!registration || !(await registration.pushManager.getSubscription())) return null;
  return getToken(messaging(config), { vapidKey: config.vapidKey, serviceWorkerRegistration: registration }).catch(() => null);
}

export async function unsubscribeFromPush(config: PushClientConfig): Promise<void> {
  await deleteToken(messaging(config)).catch(() => false);
}
