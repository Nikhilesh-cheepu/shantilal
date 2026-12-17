/**
 * GA4 + Google Ads conversion helpers (client-side).
 * Env: NEXT_PUBLIC_GA_ID (G-XXXX), NEXT_PUBLIC_GADS_ID (AW-XXXX) and optional per-action
 * conversion labels NEXT_PUBLIC_GADS_LABEL_CALL / _WHATSAPP / _DIRECTIONS / _APPOINTMENT.
 */
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "";
export const GADS_ID = process.env.NEXT_PUBLIC_GADS_ID ?? "";

export type ConversionKind = "call" | "whatsapp" | "directions" | "appointment";

const EVENT_NAMES: Record<ConversionKind, string> = {
  call: "call_click",
  whatsapp: "whatsapp_click",
  directions: "directions_click",
  appointment: "appointment_submit",
};

const GADS_LABELS: Record<ConversionKind, string> = {
  call: process.env.NEXT_PUBLIC_GADS_LABEL_CALL ?? "",
  whatsapp: process.env.NEXT_PUBLIC_GADS_LABEL_WHATSAPP ?? "",
  directions: process.env.NEXT_PUBLIC_GADS_LABEL_DIRECTIONS ?? "",
  appointment: process.env.NEXT_PUBLIC_GADS_LABEL_APPOINTMENT ?? "",
};

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackEvent(name: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", name, params);
}

/** Fires a GA4 event plus (when configured) a Google Ads conversion. */
export function trackConversion(kind: ConversionKind, params: Record<string, unknown> = {}) {
  trackEvent(EVENT_NAMES[kind], { event_category: "conversion", ...params });

  const label = GADS_LABELS[kind];
  if (GADS_ID && label) {
    trackEvent("conversion", { send_to: `${GADS_ID}/${label}`, ...params });
  }
}
