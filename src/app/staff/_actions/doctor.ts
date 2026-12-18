"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { openAccess } from "@/lib/staff/departments";
import { syncVisitOrders } from "@/lib/staff/lab";
import { requireStaff } from "@/lib/staff/session";

const item = z.object({
  medicineId: z.string().nullable(),
  name: z.string().min(1).max(160),
  dose: z.string().regex(/^(\d-\d-\d|SOS)$/),
  days: z.number().int().min(1).max(365),
  timing: z.enum(["AFTER_FOOD", "BEFORE_FOOD", "ANY"]),
  quantity: z.number().int().min(1).max(2000),
  note: z.string().max(200).optional(),
});

const consultation = z.object({
  complaints: z.array(z.string().max(80)).max(30),
  notes: z.string().max(5000).optional(),
  diagnosis: z.string().max(300).optional(),
  tests: z.array(z.string().max(80)).max(30),
  followUpDays: z.number().int().min(0).max(365),
  items: z.array(item).max(40),
});

export type ConsultationInput = z.infer<typeof consultation>;

async function ownVisit(visitId: string) {
  const staff = await requireStaff(["DOCTOR"]);
  const visit = await db.visit.findUnique({ where: { id: visitId } });
  if (!visit || (!openAccess() && staff.role !== "ADMIN" && visit.doctorId !== staff.id))
    throw new Error("Not your patient");
  return { staff, visit };
}

export async function startVisit(visitId: string) {
  const { visit } = await ownVisit(visitId);
  if (visit.status === "WAITING") {
    await db.visit.update({
      where: { id: visitId },
      data: { status: "IN_CONSULT", startedAt: new Date() },
    });
  }
}

export async function completeVisit(visitId: string, input: ConsultationInput) {
  const { visit } = await ownVisit(visitId);
  if (visit.status === "DISPENSED" || visit.status === "CANCELLED") {
    return { error: "This visit is already closed." };
  }
  const data = consultation.parse(input);

  await db.$transaction(async (tx) => {
    await tx.rxItem.deleteMany({ where: { visitId } });
    await tx.visit.update({
      where: { id: visitId },
      data: {
        complaints: data.complaints,
        notes: data.notes || null,
        diagnosis: data.diagnosis || null,
        tests: data.tests,
        followUpDays: data.followUpDays || null,
        status: "COMPLETED",
        startedAt: visit.startedAt ?? new Date(),
        completedAt: new Date(),
        items: {
          create: data.items.map((i, position) => ({
            ...i,
            note: i.note || null,
            position,
          })),
        },
      },
    });
    await syncVisitOrders(tx, visitId, visit.patientId, data.tests);
  });
  redirect("/staff/doctor?done=1");
}

export async function savePack(
  name: string,
  items: ConsultationInput["items"],
) {
  const staff = await requireStaff(["DOCTOR"]);
  const clean = z.string().trim().min(1).max(40).parse(name);
  const parsed = z.array(item).min(1).max(20).parse(items);
  await db.rxPack.create({
    data: {
      name: clean,
      doctorId: staff.id,
      items: parsed.map(({ medicineId, name, dose, days, timing }) => ({
        medicineId,
        name,
        dose,
        days,
        timing,
      })),
    },
  });
  revalidatePath("/staff/doctor");
}

export async function deletePack(packId: string) {
  const staff = await requireStaff(["DOCTOR"]);
  await db.rxPack.deleteMany({ where: { id: packId, doctorId: staff.id } });
}
