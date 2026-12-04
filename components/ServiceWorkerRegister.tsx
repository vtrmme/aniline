"use client";

import { useEffect } from "react";

export function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    const resetKey = "aniline-sw-reset-v1";

    if (process.env.NODE_ENV !== "production") {
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker
          .getRegistrations()
          .then(async (registrations) => {
            let had = registrations.length > 0;
            await Promise.all(registrations.map((r) => r.unregister()));
            if ("caches" in window) {
              const keys = await caches.keys();
              had = had || keys.length > 0;
              await Promise.all(keys.map((k) => caches.delete(k)));
            }
            if (had && !sessionStorage.getItem(resetKey)) {
              sessionStorage.setItem(resetKey, "1");
              window.location.reload();
            }
          })
          .catch(() => {});
      } else if ("caches" in window) {
        caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k)))).catch(() => {});
      }
      return;
    }

    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return null;
}
