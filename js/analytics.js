/**
 * Pageview first-party y sin cookies (Sprint 51).
 *
 * Solo envía path, sesión de pestaña y referrer. El servidor resuelve país,
 * región, ciudad y hashes; no recibe cookies ni identificadores persistentes.
 */
(function () {
  "use strict";

  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (navigator.doNotTrack === "1" || window.doNotTrack === "1") return;
  if (location.pathname.startsWith("/admin")) return;

  function sessionId() {
    try {
      const key = "woll_analytics_session";
      let value = sessionStorage.getItem(key);
      if (!value) {
        value =
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `s-${Date.now()}-${Math.random().toString(36).slice(2)}`;
        sessionStorage.setItem(key, value);
      }
      return value;
    } catch {
      return null;
    }
  }

  function send() {
    const payload = {
      page: location.pathname,
      session: sessionId(),
      referrer: document.referrer || "",
    };
    const body = JSON.stringify(payload);
    const url = "/api/analytics/pageview";

    if (navigator.sendBeacon) {
      try {
        const blob = new Blob([body], { type: "application/json" });
        if (navigator.sendBeacon(url, blob)) return;
      } catch {
        // Fallback a fetch.
      }
    }

    try {
      fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        credentials: "same-origin",
        keepalive: true,
      }).catch(() => {});
    } catch {
      // La analítica nunca debe romper la página.
    }
  }

  if (document.readyState === "complete") send();
  else window.addEventListener("load", send, { once: true });
})();
