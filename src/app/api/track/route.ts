import { z } from "zod";
import { attributionSchema, sourceOf } from "@/lib/attribution";
import { db } from "@/lib/db";
import { todayIST } from "@/lib/staff/time";

const ACTION = { call: "CALL", whatsapp: "WHATSAPP", directions: "DIRECTIONS" } as const;

const schema = z.object({
  action: z.enum(["call", "whatsapp", "directions"]),
  placement: z.string().max(60).optional(),
  path: z.string().max(300).optional(),
  attribution: attributionSchema.optional(),
});

// Best-effort in-memory throttle (per server instance).
const hits = new Map<string, number[]>();
const WINDOW_MS = 60 * 1000;
const MAX_HITS = 20;

function throttled(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_HITS;
}

const BOT = /bot|crawl|spider|slurp|headless|lighthouse|preview/i;

/** POST /api/track — anonymous call / WhatsApp / directions click for the staff Website dashboard. */
export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (BOT.test(request.headers.get("user-agent") ?? "") || throttled(ip)) return new Response(null, { status: 204 });

  let parsed;
  try {
    parsed = schema.safeParse(JSON.parse(await request.text()));
  } catch {
    return new Response(null, { status: 400 });
  }
  if (!parsed.success) return new Response(null, { status: 400 });

  const { action, placement, path, attribution } = parsed.data;
  try {
    await db.siteEvent.create({
      data: { action: ACTION[action], day: todayIST(), source: sourceOf(attribution ?? {}), placement, path },
    });
  } catch (error) {
    console.error("[track] could not save event", error);
  }
  return new Response(null, { status: 204 });
}
