import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { db } from "@/lib/db";

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const schema = z.object({
  campaigns: z
    .array(
      z.object({
        day,
        campaignId: z.string().max(30),
        campaignName: z.string().max(200),
        impressions: z.number().int().nonnegative(),
        clicks: z.number().int().nonnegative(),
        costMicros: z.number().int().nonnegative(),
        conversions: z.number().nonnegative(),
      }),
    )
    .max(5000),
  conversions: z
    .array(
      z.object({
        day,
        campaignId: z.string().max(30),
        action: z.string().max(200),
        category: z.string().max(60),
        allConversions: z.number().nonnegative(),
      }),
    )
    .max(20000),
});

function authorised(request: Request) {
  const secret = process.env.ADS_SYNC_SECRET;
  const given = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  if (!secret || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** POST /api/ads/sync — daily Google Ads numbers pushed by the account's hourly Ads script. */
export async function POST(request: Request) {
  if (!authorised(request)) return Response.json({ ok: false }, { status: 401 });

  let parsed;
  try {
    parsed = schema.safeParse(await request.json());
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }
  if (!parsed.success) return Response.json({ ok: false, error: "Invalid payload" }, { status: 422 });

  const { campaigns, conversions } = parsed.data;
  const days = [...new Set([...campaigns.map((c) => c.day), ...conversions.map((c) => c.day)])];
  if (!days.length) return Response.json({ ok: true, days: 0 });

  // Each run resends whole days, so replace them; actions that vanish from a day are dropped too.
  await db.$transaction([
    db.adsDaily.deleteMany({ where: { day: { in: days } } }),
    db.adsConversionDaily.deleteMany({ where: { day: { in: days } } }),
    db.adsDaily.createMany({ data: campaigns.map((c) => ({ ...c, costMicros: BigInt(c.costMicros) })) }),
    db.adsConversionDaily.createMany({ data: conversions, skipDuplicates: true }),
  ]);

  return Response.json({ ok: true, days: days.length, campaigns: campaigns.length, conversions: conversions.length });
}
