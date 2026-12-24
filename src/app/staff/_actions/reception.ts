"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { verifiedPhone } from "@/lib/staff/firebase-token";
import { nextToken, nextUhid } from "@/lib/staff/ids";
import { requireStaff } from "@/lib/staff/session";
import { todayIST } from "@/lib/staff/time";

export type CheckInState = { error?: string };

const newPatient = z.object({
  name: z.string().trim().min(2, "Enter the patient's name").max(80),
  age: z.coerce.number().int().min(0).max(120).optional(),
  sex: z.enum(["MALE", "FEMALE", "OTHER"], { message: "Choose sex" }),
  phone: z
    .string()
    .transform((v) => v.replace(/\D/g, "").slice(-10))
    .refine((v) => /^[6-9]\d{9}$/.test(v), "Enter a 10-digit mobile number"),
  language: z.enum(["TE", "HI", "EN"]).default("TE"),
  doctorId: z.string().min(1, "Choose a doctor"),
});

async function createVisit(
  patientId: string,
  doctorId: string,
  staffId: string,
) {
  const day = todayIST();
  return db.$transaction(async (tx) => {
    const token = await nextToken(tx, day);
    return tx.visit.create({
      data: { day, token, patientId, doctorId, checkedInById: staffId },
    });
  });
}

export async function registerAndCheckIn(
  _prev: CheckInState,
  form: FormData,
): Promise<CheckInState> {
  const staff = await requireStaff(["RECEPTION"]);
  const parsed = newPatient.safeParse({
    name: form.get("name"),
    age: form.get("age") || undefined,
    sex: form.get("sex") ?? undefined,
    phone: form.get("phone"),
    language: form.get("language") || undefined,
    doctorId: form.get("doctorId"),
  });
  if (!parsed.success)
    return {
      error: parsed.error.issues[0]?.message ?? "Please check the form.",
    };

  const { doctorId, ...p } = parsed.data;
  const otpToken = String(form.get("otpToken") ?? "");
  let phoneVerifiedAt: Date;
  if (otpToken) {
    if ((await verifiedPhone(otpToken)) !== `+91${p.phone}`)
      return { error: "The OTP was for a different number. Verify again." };
    phoneVerifiedAt = new Date();
  } else {
    const family = await db.patient.findFirst({
      where: { phone: p.phone, phoneVerifiedAt: { not: null } },
      select: { phoneVerifiedAt: true },
    });
    if (!family?.phoneVerifiedAt)
      return { error: "Verify the patient's mobile number with the OTP sent to their phone." };
    phoneVerifiedAt = family.phoneVerifiedAt;
  }
  const day = todayIST();
  const visit = await db.$transaction(async (tx) => {
    const uhid = await nextUhid(tx);
    const patient = await tx.patient.create({ data: { ...p, uhid, phoneVerifiedAt } });
    const token = await nextToken(tx, day);
    return tx.visit.create({
      data: {
        day,
        token,
        patientId: patient.id,
        doctorId,
        checkedInById: staff.id,
      },
    });
  });
  redirect(`/staff/print/slip/${visit.id}`);
}

/** Patients already registered on a mobile number, so reception can check them in instead of registering again. */
export async function patientsOnPhone(raw: string) {
  await requireStaff(["RECEPTION"]);
  const phone = raw.replace(/\D/g, "").slice(-10);
  if (!/^[6-9]\d{9}$/.test(phone)) return { patients: [], verified: false };
  const patients = await db.patient.findMany({
    where: { phone },
    orderBy: { createdAt: "asc" },
    select: { id: true, uhid: true, name: true, age: true, sex: true, phoneVerifiedAt: true },
  });
  return {
    patients: patients.map((p) => ({ id: p.id, uhid: p.uhid, name: p.name, age: p.age, sex: p.sex })),
    verified: patients.some((p) => p.phoneVerifiedAt),
  };
}

export async function checkInExisting(form: FormData) {
  const staff = await requireStaff(["RECEPTION"]);
  const patientId = String(form.get("patientId") ?? "");
  const doctorId = String(form.get("doctorId") ?? "");
  if (!patientId || !doctorId) return;

  const existing = await db.visit.findFirst({
    where: {
      patientId,
      day: todayIST(),
      status: { in: ["WAITING", "IN_CONSULT"] },
    },
  });
  const visit = existing ?? (await createVisit(patientId, doctorId, staff.id));
  redirect(`/staff/print/slip/${visit.id}`);
}

export async function cancelVisit(form: FormData) {
  await requireStaff(["RECEPTION"]);
  const id = String(form.get("visitId") ?? "");
  await db.visit.updateMany({
    where: { id, status: "WAITING" },
    data: { status: "CANCELLED" },
  });
  redirect("/staff/reception");
}
