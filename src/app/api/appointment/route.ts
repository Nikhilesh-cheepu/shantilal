import { appointmentSchema, departmentOptions, slots } from "@/lib/appointment";
import { attributionSchema, sourceOf } from "@/lib/attribution";
import { whatsappUrl } from "@/config/site";
import { db } from "@/lib/db";
import { todayIST } from "@/lib/staff/time";

// Best-effort in-memory throttle (per server instance). Swap for Redis/Upstash in production.
const hits = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS = 5;

function throttled(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_HITS;
}

/** POST /api/appointment — callback / appointment request. */
export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (throttled(ip)) {
    return Response.json({ ok: false, error: "Too many requests. Please call us directly." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const parsed = appointmentSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { ok: false, error: "Please check the form.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 422 },
    );
  }

  const data = parsed.data;
  // Honeypot filled -> pretend success so bots don't retry.
  if (data.website) return Response.json({ ok: true });

  const departmentLabel = departmentOptions.find((d) => d.value === data.department)?.label ?? data.department;
  const slotLabel = slots.find((s) => s.value === data.preferredSlot)?.label ?? data.preferredSlot;

  const lead = {
    receivedAt: new Date().toISOString(),
    name: data.name,
    phone: `+91${data.phone}`,
    department: departmentLabel,
    preferredDate: data.preferredDate ?? null,
    preferredSlot: slotLabel,
    message: data.message ?? "",
    source: "website",
  };

  const attr = attributionSchema.safeParse((body as { attribution?: unknown }).attribution);
  const attribution = attr.success ? attr.data : {};
  const source = sourceOf(attribution);

  try {
    await db.$transaction([
      db.lead.create({
        data: {
          name: lead.name,
          phone: lead.phone,
          department: departmentLabel,
          preferredDate: lead.preferredDate,
          slot: slotLabel,
          message: lead.message || null,
          source,
          gclid: attribution.gclid,
          utmSource: attribution.utmSource,
          utmMedium: attribution.utmMedium,
          utmCampaign: attribution.utmCampaign,
          landingPath: attribution.landingPath,
        },
      }),
      db.siteEvent.create({ data: { action: "APPOINTMENT", day: todayIST(), source, path: attribution.landingPath } }),
    ]);
  } catch (error) {
    // Never lose the patient's request: it is still logged and offered on WhatsApp.
    console.error("[appointment] could not save lead", error);
  }

  console.info("[appointment]", JSON.stringify({ ...lead, source }));

  // Optional notification: any webhook (Zapier / Make / Slack / n8n / Google Apps Script).
  const webhook = process.env.APPOINTMENT_WEBHOOK_URL;
  if (webhook) {
    try {
      await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lead),
        signal: AbortSignal.timeout(5000),
      });
    } catch (error) {
      console.error("[appointment] webhook failed", error);
    }
  }

  const waText = [
    "Hello Shantilal Hospital, I would like to book an appointment.",
    `Name: ${lead.name}`,
    `Phone: ${lead.phone}`,
    `Department: ${departmentLabel}`,
    `Preferred: ${lead.preferredDate ?? "any day"}, ${slotLabel}`,
    lead.message ? `Note: ${lead.message}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return Response.json({ ok: true, whatsappUrl: whatsappUrl(waText) });
}
