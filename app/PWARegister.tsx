"use client";

import { useEffect } from "react";

/**
 * Side quest 04 · offline. Registers a minimal service worker that
 * caches the shell + tunnel archive + a self-contained offline 404.
 * Online HTTP 404 status is untouched.
 */
export default function PWARegister() {
  useEffect(() => {
    if (typeof navigator === "undefined") return;
    if (!("serviceWorker" in navigator)) return;
    if (location.protocol === "http:" && location.hostname !== "localhost") return;

    let cancelled = false;
    navigator.serviceWorker
      .register("/sw.js")
      .catch(() => {})
      .finally(() => {
        cancelled = false;
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
