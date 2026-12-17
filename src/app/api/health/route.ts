export async function GET() {
  return Response.json({ ok: true, service: "shantilal-hospital" }, { headers: { "Cache-Control": "no-store" } });
}
