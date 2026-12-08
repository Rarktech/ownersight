"use client";

// Lightweight first-party funnel tracking. Events land in Supabase
// (funnel_events) and power the internal dashboard.

function getSessionId(): string {
  try {
    let id = window.sessionStorage.getItem("os_sid");
    if (!id) {
      id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      window.sessionStorage.setItem("os_sid", id);
    }
    return id;
  } catch {
    return "nosession";
  }
}

export function getUtm() {
  if (typeof window === "undefined") return {};
  const p = new URLSearchParams(window.location.search);
  return {
    utm_source: p.get("utm_source"),
    utm_medium: p.get("utm_medium"),
    utm_campaign: p.get("utm_campaign"),
  };
}

export function sessionId() {
  if (typeof window === "undefined") return "";
  return getSessionId();
}

export function trackEvent(
  event: string,
  extra: { lead_id?: string | null; meta?: Record<string, unknown> } = {}
) {
  if (typeof window === "undefined") return;
  const body = JSON.stringify({
    event,
    session_id: getSessionId(),
    lead_id: extra.lead_id || null,
    meta: extra.meta || null,
    ...getUtm(),
  });
  try {
    if (navigator.sendBeacon) {
      navigator.sendBeacon("/api/track", new Blob([body], { type: "application/json" }));
      return;
    }
  } catch {
    // fall through
  }
  fetch("/api/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => {});
}
