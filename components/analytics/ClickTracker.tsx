"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/track";

/**
 * One delegated click listener for the whole site. Any element with
 * `data-track="event_name"` is reported on click; extra `data-track-*`
 * attributes become event properties (e.g. data-track-slug → slug).
 * Keeps server components free of client-side click handlers.
 */
export function ClickTracker() {
  useEffect(() => {
    function onClick(e: MouseEvent) {
      const target = (e.target as Element | null)?.closest<HTMLElement>("[data-track]");
      if (!target) return;

      const props: Record<string, string> = {};
      for (const [key, value] of Object.entries(target.dataset)) {
        if (key.startsWith("track") && key !== "track" && value !== undefined) {
          const prop = key.slice(5);
          props[prop.charAt(0).toLowerCase() + prop.slice(1)] = value;
        }
      }
      trackEvent(target.dataset.track!, props);
    }

    // Capture phase so the event is recorded before navigation starts
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}
