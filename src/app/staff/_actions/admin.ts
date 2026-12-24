"use server";

import { randomInt } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { toE164 } from "@/lib/staff/phone";
import { hashPin } from "@/lib/staff/pin";
import { requireStaff } from "@/lib/staff/session";

export type AdminState = { error?: string; ok?: string };

const pinSchema = z.string().regex(/^\d{4,6}$/, "PIN must be 4–6 digits");

export async function createStaff(
  _prev: AdminState,
  form: FormData,
): Promise<AdminState> {
  await requireStaff(["ADMIN"]);
  const parsed = z
    .object({
      name: z.string().trim().min(2).max(80),
      username: z
        .string()
        .trim()
        .toLowerCase()
        .regex(
          /^[a-z0-9-]{3,40}$/,
          "Username: 3–40 letters, numbers or dashes",
        ),
      role: z.enum(["ADMIN", "RECEPTION", "DOCTOR", "PHARMACY", "LAB", "NURSE"]),
      pin: pinSchema,
      phone: z.string().trim().optional(),
      credential: z.string().trim().max(80).optional(),
      department: z.string().trim().max(80).optional(),
    })
    .safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const { pin, phone: rawPhone, ...rest } = parsed.data;
  const phone = rawPhone ? toE164(rawPhone) : null;
  if (rawPhone && !phone) return { error: "Mobile: enter a 10-digit number" };
  if (await db.staff.findUnique({ where: { username: rest.username } }))
    return { error: "Username already taken" };
  if (phone && (await db.staff.findUnique({ where: { phone } })))
    return { error: "That mobile number is already used" };
  await db.staff.create({
    data: {
      ...rest,
      phone,
      credential: rest.credential || null,
      department: rest.department || null,
      pinHash: hashPin(pin),
    },
  });
  revalidatePath("/staff/admin");
  return { ok: `${rest.name} added` };
}

export async function resetPin(form: FormData) {
  await requireStaff(["ADMIN"]);
  const id = String(form.get("staffId"));
  const pin = pinSchema.safeParse(String(form.get("pin") ?? ""));
  if (!pin.success) return;
  await db.staff.update({
    where: { id },
    data: { pinHash: hashPin(pin.data) },
  });
  revalidatePath("/staff/admin");
}

export async function setPhone(_prev: AdminState, form: FormData): Promise<AdminState> {
  await requireStaff(["ADMIN"]);
  const id = String(form.get("staffId"));
  const raw = String(form.get("phone") ?? "").trim();
  const phone = raw ? toE164(raw) : null;
  if (raw && !phone) return { error: "Enter a 10-digit mobile number" };
  if (phone) {
    const taken = await db.staff.findFirst({ where: { phone, NOT: { id } }, select: { name: true } });
    if (taken) return { error: `Already used by ${taken.name}` };
  }
  await db.staff.update({ where: { id }, data: { phone } });
  revalidatePath("/staff/admin");
  return { ok: phone ? "Saved" : "Removed" };
}

const ROLES = ["ADMIN", "RECEPTION", "DOCTOR", "PHARMACY", "LAB", "NURSE"] as const;

async function freeUsername(name: string, phone: string) {
  const base = `${name.toLowerCase().replace(/^dr\.?\s+/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30) || "staff"}-${phone.slice(-4)}`;
  for (let n = 0; ; n++) {
    const username = n ? `${base}-${n}` : base;
    if (!(await db.staff.findUnique({ where: { username } }))) return username;
  }
}

/** Approve a verified number: either link it to an existing account (keeps a doctor's history) or create a new one with the chosen role. */
export async function grantAccess(form: FormData) {
  await requireStaff(["ADMIN"]);
  const request = await db.accessRequest.findUnique({ where: { id: String(form.get("requestId")) } });
  if (!request) return;
  const [kind, value] = String(form.get("access") ?? "").split(":");
  if (await db.staff.findUnique({ where: { phone: request.phone } })) {
    await db.accessRequest.delete({ where: { id: request.id } });
  } else if (kind === "staff" && value) {
    await db.$transaction([
      db.staff.update({ where: { id: value }, data: { phone: request.phone, active: true } }),
      db.accessRequest.delete({ where: { id: request.id } }),
    ]);
  } else if (kind === "new" && (ROLES as readonly string[]).includes(value ?? "")) {
    const username = await freeUsername(request.name, request.phone);
    await db.$transaction([
      db.staff.create({
        data: {
          name: request.name,
          username,
          phone: request.phone,
          role: value as (typeof ROLES)[number],
          pinHash: hashPin(randomInt(100000, 1000000).toString()),
        },
      }),
      db.accessRequest.delete({ where: { id: request.id } }),
    ]);
  }
  revalidatePath("/staff/admin");
}

export async function rejectAccess(form: FormData) {
  await requireStaff(["ADMIN"]);
  await db.accessRequest.deleteMany({ where: { id: String(form.get("requestId")) } });
  revalidatePath("/staff/admin");
}

export async function setRole(form: FormData) {
  const me = await requireStaff(["ADMIN"]);
  const id = String(form.get("staffId"));
  const role = String(form.get("role"));
  if (id === me.id || !(ROLES as readonly string[]).includes(role)) return;
  await db.staff.update({ where: { id }, data: { role: role as (typeof ROLES)[number] } });
  revalidatePath("/staff/admin");
}

export async function toggleStaff(form: FormData) {
  const me = await requireStaff(["ADMIN"]);
  const id = String(form.get("staffId"));
  if (id === me.id) return;
  const s = await db.staff.findUnique({ where: { id } });
  if (s) await db.staff.update({ where: { id }, data: { active: !s.active } });
  revalidatePath("/staff/admin");
}

export async function createMedicine(
  _prev: AdminState,
  form: FormData,
): Promise<AdminState> {
  const me = await requireStaff(["ADMIN", "PHARMACY"]);
  const parsed = z
    .object({
      name: z.string().trim().min(2).max(160),
      form: z.string().trim().min(2).max(40),
      stock: z.coerce.number().int().min(0).max(100000),
      lowStock: z.coerce.number().int().min(0).max(100000),
    })
    .safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  if (await db.medicine.findUnique({ where: { name: parsed.data.name } }))
    return { error: "Medicine already exists" };
  const med = await db.medicine.create({ data: parsed.data });
  if (med.stock > 0) {
    await db.stockMove.create({
      data: {
        medicineId: med.id,
        change: med.stock,
        reason: "OPENING",
        staffId: me.id,
      },
    });
  }
  revalidatePath("/staff/admin/stock");
  return { ok: `${med.name} added` };
}

export async function addStock(form: FormData) {
  const me = await requireStaff(["ADMIN", "PHARMACY"]);
  const id = String(form.get("medicineId"));
  const qty = Number(form.get("qty"));
  if (!Number.isInteger(qty) || qty === 0 || Math.abs(qty) > 100000) return;
  await db.$transaction([
    db.medicine.update({ where: { id }, data: { stock: { increment: qty } } }),
    db.stockMove.create({
      data: {
        medicineId: id,
        change: qty,
        reason: qty > 0 ? "PURCHASE" : "ADJUST",
        staffId: me.id,
      },
    }),
  ]);
  revalidatePath("/staff/admin/stock");
}
