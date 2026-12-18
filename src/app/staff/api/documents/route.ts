import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getStaff } from "@/lib/staff/session";

const MAX_BYTES = 4 * 1024 * 1024;
const ALLOWED = /^(image\/(jpeg|png|webp|heic|heif)|application\/pdf)$/;

export async function POST(request: Request) {
  const staff = await getStaff();
  if (!staff || staff.role === "PHARMACY")
    return NextResponse.json({ error: "Not allowed" }, { status: 403 });

  const form = await request.formData();
  const file = form.get("file");
  const patientId = String(form.get("patientId") ?? "");
  const visitId = form.get("visitId") ? String(form.get("visitId")) : null;
  const labOrderId = form.get("labOrderId") ? String(form.get("labOrderId")) : null;
  const admissionId = form.get("admissionId") ? String(form.get("admissionId")) : null;

  if (!(file instanceof File))
    return NextResponse.json({ error: "No file" }, { status: 400 });
  if (!ALLOWED.test(file.type))
    return NextResponse.json({ error: "Only photos or PDF" }, { status: 400 });
  if (file.size > MAX_BYTES)
    return NextResponse.json(
      { error: "File is larger than 4 MB" },
      { status: 400 },
    );

  const patient = await db.patient.findUnique({
    where: { id: patientId },
    select: { id: true },
  });
  if (!patient)
    return NextResponse.json({ error: "Patient not found" }, { status: 404 });
  if (visitId) {
    const visit = await db.visit.findFirst({
      where: { id: visitId, patientId },
      select: { id: true },
    });
    if (!visit)
      return NextResponse.json({ error: "Visit not found" }, { status: 404 });
  }

  if (labOrderId && !(await db.labOrder.findFirst({ where: { id: labOrderId, patientId }, select: { id: true } })))
    return NextResponse.json({ error: "Lab order not found" }, { status: 404 });
  if (admissionId && !(await db.admission.findFirst({ where: { id: admissionId, patientId }, select: { id: true } })))
    return NextResponse.json({ error: "Admission not found" }, { status: 404 });

  const doc = await db.document.create({
    data: {
      patientId,
      visitId,
      labOrderId,
      admissionId,
      name: file.name.slice(0, 160) || "document",
      mime: file.type,
      size: file.size,
      data: new Uint8Array(await file.arrayBuffer()),
      uploadedById: staff.id,
    },
    select: { id: true },
  });
  return NextResponse.json({ id: doc.id });
}
