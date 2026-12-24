import { z } from "zod";

/** Where a visitor came from — captured on landing, sent with leads and click events. */
export const attributionSchema = z
  .object({
    gclid: z.string().max(200).optional(),
    utmSource: z.string().max(100).optional(),
    utmMedium: z.string().max(100).optional(),
    utmCampaign: z.string().max(200).optional(),
    landingPath: z.string().max(300).optional(),
    referrer: z.string().max(200).optional(),
  })
  .partial();

export type Attribution = z.infer<typeof attributionSchema>;

const KEY = "sh_attr";
const TTL_MS = 30 * 86_400_000;

/** Runs on every public page load. A new ad click or tagged link replaces the stored source; plain visits keep it. */
export function captureAttribution() {
  try {
    const url = new URL(window.location.href);
    const q = url.searchParams;
    const gclid = q.get("gclid") ?? q.get("gbraid") ?? q.get("wbraid") ?? undefined;
    const tagged = gclid || q.get("utm_source");
    const stored = readStored();
    if (!tagged && stored) return;

    const ref = document.referrer ? new URL(document.referrer) : null;
    const attr: Attribution = {
      gclid,
      utmSource: q.get("utm_source") ?? undefined,
      utmMedium: q.get("utm_medium") ?? undefined,
      utmCampaign: q.get("utm_campaign") ?? undefined,
      landingPath: url.pathname,
      referrer: ref && ref.host !== url.host ? ref.host : undefined,
    };
    localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), attr }));
  } catch {
    // Storage blocked (private mode) — tracking just falls back to "direct".
  }
}

function readStored(): Attribution | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const { at, attr } = JSON.parse(raw) as { at: number; attr: Attribution };
    return Date.now() - at < TTL_MS ? attr : null;
  } catch {
    return null;
  }
}

export function getAttribution(): Attribution {
  return (typeof window === "undefined" ? null : readStored()) ?? {};
}

/** Collapses an attribution into one channel name for reports. */
export function sourceOf(attr: Attribution) {
  if (attr.gclid) return "google_ads";
  if (attr.utmSource) return attr.utmSource.toLowerCase().slice(0, 40);
  const ref = attr.referrer?.toLowerCase() ?? "";
  if (!ref) return "direct";
  if (ref.includes("google.")) return "google";
  if (ref.includes("facebook.") || ref.includes("fb.")) return "facebook";
  if (ref.includes("instagram.")) return "instagram";
  if (ref.includes("bing.")) return "bing";
  return ref.replace(/^www\./, "").slice(0, 40);
}

export const SOURCE_LABEL: Record<string, string> = {
  google_ads: "Google Ads",
  google: "Google search / Maps",
  direct: "Direct / unknown",
  facebook: "Facebook",
  instagram: "Instagram",
  bing: "Bing",
};
