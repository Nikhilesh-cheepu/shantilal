"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/staff/session";

export async function dispense(form: FormData) {
  const staff = await requireStaff(["PHARMACY"]);
  const visitId = String(form.get("visitId") ?? "");

  await db.$transaction(async (tx) => {
    const visit = await tx.visit.findUnique({
      where: { id: visitId },
      include: { items: { include: { medicine: true } } },
    });
    if (!visit || visit.status !== "COMPLETED") return;

    for (const line of visit.items) {
      if (!line.medicine) continue;
      const given = Math.min(line.quantity, Math.max(0, line.medicine.stock));
      await tx.rxItem.update({
        where: { id: line.id },
        data: { dispensed: given },
      });
      if (given > 0) {
        await tx.medicine.update({
          where: { id: line.medicine.id },
          data: { stock: { decrement: given } },
        });
        await tx.stockMove.create({
          data: {
            medicineId: line.medicine.id,
            change: -given,
            reason: "DISPENSE",
            visitId,
            staffId: staff.id,
          },
        });
      }
    }
    await tx.visit.update({
      where: { id: visitId },
      data: {
        status: "DISPENSED",
        dispensedAt: new Date(),
        dispensedById: staff.id,
      },
    });
  });
  redirect("/staff/pharmacy?dispensed=1");
}

/** Accepts what a barcode/QR scanner types: a full slip URL, a UHID, or a token number. */
export async function findBySlip(form: FormData) {
  await requireStaff(["PHARMACY", "RECEPTION", "DOCTOR"]);
  const raw = String(form.get("code") ?? "").trim();
  const uhid = raw.match(/SH-\d{6}/i)?.[0]?.toUpperCase();
  if (uhid) redirect(`/staff/p/${uhid}`);
  if (/^\d{1,4}$/.test(raw)) redirect(`/staff/pharmacy?token=${raw}`);
  redirect(`/staff/pharmacy?notfound=1`);
}
