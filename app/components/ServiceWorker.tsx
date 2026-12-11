"use client";

import { useEffect } from "react";

/**
 * Registers the service worker. Chrome only offers the install prompt and the
 * share-sheet target when a worker with a fetch handler is registered.
 */
export default function ServiceWorker() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    if (location.protocol !== "https:" && location.hostname !== "localhost") return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Install simply stays unavailable; the app works either way.
    });
  }, []);
  return null;
}
