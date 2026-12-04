import { track as vercelTrack } from "@vercel/analytics";

type EventProps = Record<string, string | number | boolean | null>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Send a conversion/engagement event to Vercel Analytics and, when GA is
 * configured, to Google Analytics. Safe to call on the server (no-op).
 */
export function trackEvent(name: string, props: EventProps = {}) {
  if (typeof window === "undefined") return;
  try {
    vercelTrack(name, props);
  } catch {
    // Analytics must never break the UI
  }
  window.gtag?.("event", name, props);
}
