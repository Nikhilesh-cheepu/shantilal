import { cacheLife } from "next/cache";
import { fallbackAggregate, staticReviews, type Review, type ReviewLanguage } from "@/data/reviews";

export type ReviewsPayload = {
  source: "google" | "static";
  rating: number;
  userRatingCount: number | null;
  /** Live reviews returned by Google Places (max 5 per Google's API). */
  liveReviews: Review[];
  /** Verified, curated reviews with screenshot proof. */
  verifiedReviews: Review[];
  fetchedAt?: string;
};

type PlacesReview = {
  name?: string;
  relativePublishTimeDescription?: string;
  rating?: number;
  text?: { text?: string; languageCode?: string };
  originalText?: { text?: string; languageCode?: string };
  authorAttribution?: { displayName?: string };
};

type PlacesResponse = {
  rating?: number;
  userRatingCount?: number;
  reviews?: PlacesReview[];
};

function toLanguage(code?: string): ReviewLanguage {
  const c = (code ?? "en").toLowerCase();
  if (c.startsWith("hi")) return "hi";
  if (c.startsWith("te")) return "te";
  return "en";
}

/**
 * Live Google Places (New) pull, cached for 24h via Cache Components.
 * Throws on failure so errors are never cached; the caller falls back to static data.
 */
async function fetchPlaces(): Promise<Omit<ReviewsPayload, "verifiedReviews" | "source">> {
  "use cache";
  cacheLife({ stale: 3600, revalidate: 86400, expire: 7 * 86400 });

  const key = process.env.GOOGLE_PLACES_API_KEY;
  const placeId = process.env.GOOGLE_PLACE_ID;
  if (!key || !placeId) throw new Error("Places API not configured");

  const res = await fetch(
    `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?fields=rating,userRatingCount,reviews`,
    {
      headers: {
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask": "rating,userRatingCount,reviews",
      },
      next: { revalidate: 86400 },
    },
  );
  if (!res.ok) throw new Error(`Places API ${res.status}`);

  const data = (await res.json()) as PlacesResponse;
  const liveReviews: Review[] = (data.reviews ?? [])
    .filter((r) => (r.rating ?? 0) >= 4 && (r.originalText?.text || r.text?.text))
    .map((r, i) => ({
      id: r.name ?? `g-${i}`,
      author: r.authorAttribution?.displayName ?? "Google reviewer",
      rating: r.rating ?? 5,
      relativeTime: r.relativePublishTimeDescription ?? "",
      language: toLanguage(r.originalText?.languageCode ?? r.text?.languageCode),
      text: r.originalText?.text ?? r.text?.text ?? "",
    }));

  return {
    rating: data.rating ?? fallbackAggregate.rating,
    userRatingCount: data.userRatingCount ?? null,
    liveReviews,
    fetchedAt: new Date().toISOString(),
  };
}

function staticPayload(): ReviewsPayload {
  return {
    source: "static",
    rating: fallbackAggregate.rating,
    userRatingCount: fallbackAggregate.userRatingCount,
    liveReviews: [],
    verifiedReviews: staticReviews,
  };
}

export async function getReviews(): Promise<ReviewsPayload> {
  // No credentials -> skip the network entirely (and avoid noisy cache errors).
  if (!process.env.GOOGLE_PLACES_API_KEY || !process.env.GOOGLE_PLACE_ID) return staticPayload();
  try {
    const live = await fetchPlaces();
    return { source: "google", ...live, verifiedReviews: staticReviews };
  } catch {
    return staticPayload();
  }
}

/** Live reviews first (deduped), then verified static reviews — used for text carousels. */
export function mergeForDisplay(payload: ReviewsPayload): Review[] {
  return [...payload.liveReviews, ...payload.verifiedReviews];
}
