// İşbirik Standard PWA Service Worker (v1)
// Supports installability, static shell caching, and Web Push notifications.
// Financial/inventory writes remain online-only to prevent offline data conflicts.

const CACHE_NAME = "isbirik-shell-v1";
const SHELL_ASSETS = ["/manifest.webmanifest", "/icons/isbirik-icon.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.pathname.startsWith("/api/")) return;

  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});

self.addEventListener("push", (event) => {
  const payload = event.data ? event.data.json() : {};
  const title = payload.title || "İşbirik Bildirimi";
  const options = {
    body: payload.body || "Panelinizde yeni bir güncelleme var.",
    icon: "/icons/isbirik-icon.svg",
    badge: "/icons/isbirik-icon.svg",
    data: { url: payload.url || "/app" },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || "/app";
  event.waitUntil(self.clients.openWindow(targetUrl));
});
