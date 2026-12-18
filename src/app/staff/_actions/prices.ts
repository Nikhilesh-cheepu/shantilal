"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/staff/session";

const rupees = z.coerce.number().min(0).max(10_000_000).transform((r) => Math.round(r * 100));
const gst = z.coerce.number().int().refine((r) => [0, 5, 12, 18].includes(r));

function done() {
  revalidatePath("/staff/admin/prices");
}

export async function saveService(form: FormData) {
  await requireStaff(["ADMIN"]);
  const data = z
    .object({
      id: z.string().optional(),
      name: z.string().trim().min(2).max(80),
      kind: z.enum(["CONSULTATION", "LAB", "SCAN", "PROCEDURE", "OTHER"]),
      price: rupees,
      gstRate: gst,
      active: z.string().optional(),
    })
    .parse(Object.fromEntries(form));
  const { id, active, ...rest } = data;
  if (id) await db.service.update({ where: { id }, data: { ...rest, active: active !== "off" } });
  else await db.service.upsert({ where: { name: rest.name }, update: { ...rest, active: true }, create: rest });
  done();
}

export async function saveDoctorFee(form: FormData) {
  await requireStaff(["ADMIN"]);
  const { id, fee } = z.object({ id: z.string(), fee: rupees }).parse(Object.fromEntries(form));
  await db.staff.update({ where: { id }, data: { fee } });
  done();
}

export async function saveMedicinePrice(form: FormData) {
  await requireStaff(["ADMIN"]);
  const { id, price, gstRate, hsn } = z
    .object({ id: z.string(), price: rupees, gstRate: gst, hsn: z.string().trim().regex(/^\d{4,8}$/) })
    .parse(Object.fromEntries(form));
  await db.medicine.update({ where: { id }, data: { price, gstRate, hsn } });
  done();
}

export async function saveWard(form: FormData) {
  await requireStaff(["ADMIN"]);
  const { id, dailyRate } = z.object({ id: z.string(), dailyRate: rupees }).parse(Object.fromEntries(form));
  await db.ward.update({ where: { id }, data: { dailyRate } });
  done();
}
