"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { nextAdmissionNo } from "@/lib/staff/ids";
import { requireStaff } from "@/lib/staff/session";

export type IpdState = { error?: string };

const AREA = ["RECEPTION", "NURSE", "DOCTOR"] as const;

async function bedIsFree(bedId: string) {
  const bed = await db.bed.findFirst({ where: { id: bedId, active: true } });
  if (!bed) return false;
  return !(await db.admission.findFirst({ where: { bedId, status: "ADMITTED" }, select: { id: true } }));
}

export async function admitPatient(_prev: IpdState, form: FormData): Promise<IpdState> {
  await requireStaff([...AREA]);
  const parsed = z
    .object({
      patientId: z.string().min(1, "Choose the patient"),
      doctorId: z.string().min(1, "Choose the consultant"),
      bedId: z.string().min(1, "Choose a bed"),
      reason: z.string().trim().min(2, "Write the reason for admission").max(500),
      attendant: z.string().trim().max(80).optional(),
      attendantPhone: z.string().trim().max(15).optional(),
    })
    .safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Please check the form." };
  const d = parsed.data;
  if (await db.admission.findFirst({ where: { patientId: d.patientId, status: "ADMITTED" }, select: { id: true } }))
    return { error: "This patient is already admitted." };
  if (!(await bedIsFree(d.bedId))) return { error: "That bed was just taken — pick another." };

  const admission = await db.$transaction(async (tx) =>
    tx.admission.create({
      data: {
        number: await nextAdmissionNo(tx),
        patientId: d.patientId,
        doctorId: d.doctorId,
        bedId: d.bedId,
        reason: d.reason,
        attendant: d.attendant || null,
        attendantPhone: d.attendantPhone || null,
      },
    }),
  );
  redirect(`/staff/ipd/${admission.id}`);
}

export async function transferBed(form: FormData) {
  await requireStaff([...AREA]);
  const id = String(form.get("admissionId") ?? "");
  const bedId = String(form.get("bedId") ?? "");
  if (!(await bedIsFree(bedId))) return;
  await db.admission.updateMany({ where: { id, status: "ADMITTED" }, data: { bedId } });
  revalidatePath(`/staff/ipd/${id}`);
}

export async function addWardNote(form: FormData) {
  const staff = await requireStaff([...AREA]);
  const admissionId = String(form.get("admissionId") ?? "");
  const text = String(form.get("text") ?? "").trim().slice(0, 2000);
  const vitals = Object.fromEntries(
    ["bp", "pulse", "temp", "spo2", "sugar"]
      .map((k) => [k, String(form.get(k) ?? "").trim().slice(0, 12)])
      .filter(([, v]) => v),
  );
  if (!text && !Object.keys(vitals).length) return;
  await db.wardNote.create({
    data: { admissionId, staffId: staff.id, text: text || null, vitals: Object.keys(vitals).length ? vitals : undefined },
  });
  revalidatePath(`/staff/ipd/${admissionId}`);
}

const summary = z.object({
  finalDiagnosis: z.string().max(1000),
  course: z.string().max(5000),
  procedures: z.string().max(2000),
  condition: z.string().max(500),
  medicines: z.string().max(3000),
  advice: z.string().max(3000),
  followUp: z.string().max(500),
});

export async function saveDischarge(_prev: IpdState, form: FormData): Promise<IpdState> {
  await requireStaff(["DOCTOR", "NURSE"]);
  const id = String(form.get("admissionId") ?? "");
  const discharge = form.get("intent") === "discharge";
  const data = summary.parse(
    Object.fromEntries(Object.keys(summary.shape).map((k) => [k, String(form.get(k) ?? "").trim()])),
  );
  if (discharge && !data.finalDiagnosis) return { error: "Add the final diagnosis before discharging." };
  const clean = Object.fromEntries(Object.entries(data).map(([k, v]) => [k, v || null]));
  const a = await db.admission.findUnique({ where: { id } });
  if (!a) return { error: "Admission not found." };
  await db.admission.update({
    where: { id },
    data: { ...clean, ...(discharge && a.status === "ADMITTED" ? { status: "DISCHARGED", dischargedAt: new Date() } : {}) },
  });
  revalidatePath(`/staff/ipd/${id}`);
  if (discharge) redirect(`/staff/ipd/${id}?discharged=1`);
  return {};
}
