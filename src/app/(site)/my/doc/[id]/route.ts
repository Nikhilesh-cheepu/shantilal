import { db } from "@/lib/db";
import { patientPhone } from "@/lib/patient-session";

/** A report or scan, only for the patient whose OTP-verified number it belongs to. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const phone = await patientPhone();
  if (!phone) return new Response("Please log in", { status: 401 });
  const { id } = await params;
  const doc = await db.document.findFirst({ where: { id, patient: { phone, phoneVerifiedAt: { not: null } } } });
  if (!doc) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(doc.data), {
    headers: {
      "Content-Type": doc.mime,
      "Content-Disposition": `inline; filename="${encodeURIComponent(doc.name)}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
