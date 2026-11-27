self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

function readPayload(event) {
  try {
    const raw = event.data ? event.data.json() : {};
    return raw.data || raw.notification || raw;
  } catch {
    return { title: "ModaFlow", body: event.data ? event.data.text() : "" };
  }
}

async function deliver(data) {
  const link = data.link || "/dashboard/notificaciones";
  const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  windows.forEach((w) => w.postMessage({ type: "modaflow:notification" }));
  if (windows.some((w) => w.visibilityState === "visible" && w.focused)) return;
  await self.registration.showNotification(data.title || "ModaFlow", {
    body: data.body || "",
    icon: "/brand/app-icon-192.png",
    badge: "/brand/app-icon-64.png",
    data: { link },
  });
}

self.addEventListener("push", (event) => event.waitUntil(deliver(readPayload(event))));

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.link || "/dashboard/notificaciones", self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
      const open = windows.find((w) => w.url.startsWith(self.location.origin));
      if (open) return open.navigate(target).then((w) => (w || open).focus());
      return self.clients.openWindow(target);
    }),
  );
});
