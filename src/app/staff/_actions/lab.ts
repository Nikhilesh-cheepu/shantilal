"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { kindOf } from "@/lib/staff/lab";
import { requireStaff } from "@/lib/staff/session";

export async function orderForAdmission(form: FormData) {
  await requireStaff(["DOCTOR", "NURSE"]);
  const admissionId = String(form.get("admissionId") ?? "");
  const test = z.string().trim().min(2).max(80).parse(form.get("test"));
  const a = await db.admission.findUnique({ where: { id: admissionId } });
  if (!a || a.status !== "ADMITTED") return;
  await db.$transaction(async (tx) => {
    await tx.labOrder.create({ data: { admissionId, patientId: a.patientId, test, kind: await kindOf(tx, test) } });
  });
  revalidatePath(`/staff/ipd/${admissionId}`);
}

export async function markSample(form: FormData) {
  await requireStaff(["LAB"]);
  await db.labOrder.updateMany({
    where: { id: String(form.get("orderId")), status: "ORDERED" },
    data: { status: "SAMPLE_TAKEN", sampleAt: new Date() },
  });
  revalidatePath("/staff/lab");
}

export type ResultState = { error?: string };

export async function saveResult(_prev: ResultState, form: FormData): Promise<ResultState> {
  const staff = await requireStaff(["LAB"]);
  const id = String(form.get("orderId") ?? "");
  const result = String(form.get("result") ?? "").trim();
  if (result.length < 1) return { error: "Type the result (or attach the report and write “See attached”)." };
  const updated = await db.labOrder.updateMany({
    where: { id, status: { in: ["ORDERED", "SAMPLE_TAKEN", "DONE"] } },
    data: {
      status: "DONE",
      result: result.slice(0, 4000),
      abnormal: form.get("abnormal") === "on",
      reportedAt: new Date(),
      reportedById: staff.id,
      seenAt: null,
    },
  });
  if (!updated.count) return { error: "This order was cancelled." };
  redirect("/staff/lab?done=1");
}

export async function cancelOrder(form: FormData) {
  await requireStaff(["LAB", "DOCTOR"]);
  await db.labOrder.updateMany({
    where: { id: String(form.get("orderId")), status: { in: ["ORDERED", "SAMPLE_TAKEN"] } },
    data: { status: "CANCELLED" },
  });
  revalidatePath("/staff/lab");
}

export async function markSeen(form: FormData) {
  await requireStaff(["DOCTOR"]);
  await db.labOrder.updateMany({ where: { id: String(form.get("orderId")), status: "DONE" }, data: { seenAt: new Date() } });
  revalidatePath("/staff/doctor");
}
