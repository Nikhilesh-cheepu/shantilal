import { getReviews } from "@/lib/reviews";

/** GET /api/reviews — Google Places (New) reviews, cached 24h, with static fallback. */
export async function GET() {
  const data = await getReviews();
  return Response.json(data, {
    headers: {
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600",
    },
  });
}
