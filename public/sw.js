/**
 * The only reason this file exists: without a service worker with a fetch
 * handler, Chrome will not install a manifest's share_target, so TY.Next never
 * appears in the Android share sheet.
 *
 * It deliberately does no caching. Caching a Supabase-backed app would serve
 * stale rows after a write and make "saved but missing" bugs. The offline
 * fallback is the browser's own.
 */
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", () => {
  // Presence of a fetch listener is what makes the app installable as a share
  // target. Returning nothing lets the request continue to the network.
});
