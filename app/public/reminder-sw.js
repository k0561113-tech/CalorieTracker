// Service worker for NutriLife meal/medication reminders.
// It only does one job: show a persistent, alarm-style browser notification
// when asked to by the page (via postMessage), so the alert can still appear
// while the tab is minimized or in the background.

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("message", (event) => {
  const data = event.data || {};
  if (data.type !== "SHOW_REMINDER") return;

  const title = data.title || "NutriLife Reminder";
  const body = data.body || "It's time!";

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: "/vite.svg",
      badge: "/vite.svg",
      tag: data.tag || "nutrilife-reminder",
      requireInteraction: true,
      vibrate: [200, 100, 200, 100, 200],
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window" }).then((clientList) => {
      for (const client of clientList) {
        if ("focus" in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow("/meals");
    })
  );
});
