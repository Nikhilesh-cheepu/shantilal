"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { DEPT, openAccess, type AreaKey } from "@/lib/staff/departments";
import { verifiedPhone } from "@/lib/staff/firebase-token";
import { toE164 } from "@/lib/staff/phone";
import { verifyPin } from "@/lib/staff/pin";
import { ROLE_HOME, createSession, destroySession } from "@/lib/staff/session";

export type PinState = { error?: string };

function areaOf(form: FormData): AreaKey | null {
  const key = String(form.get("area") ?? "").toUpperCase();
  return key in DEPT ? (key as AreaKey) : null;
}

function home(area: AreaKey | null, role: keyof typeof ROLE_HOME) {
  return area && (openAccess() || DEPT[area].role === role || role === "ADMIN") ? DEPT[area].href : ROLE_HOME[role];
}

/** Tile on /staff. With open access and a single account for the area, walk straight in; otherwise pick a person. */
export async function chooseRole(form: FormData) {
  const area = areaOf(form);
  if (!area) redirect("/staff");
  const role = DEPT[area].role;
  if (openAccess()) {
    const people = await db.staff.findMany({ where: { role, active: true }, select: { id: true }, take: 2 });
    if (people.length === 1) {
      await createSession(people[0]!.id);
      redirect(DEPT[area].href);
    }
  }
  redirect(`/staff/enter/${area.toLowerCase()}`);
}

/** Open access only: enter as the chosen person without a PIN. */
export async function enterAs(form: FormData) {
  if (!openAccess()) redirect("/staff");
  const staff = await db.staff.findFirst({ where: { id: String(form.get("staffId")), active: true } });
  if (!staff) redirect("/staff");
  await createSession(staff.id);
  redirect(home(areaOf(form), staff.role));
}

export async function enterWithPin(_prev: PinState, form: FormData): Promise<PinState> {
  const pin = String(form.get("pin") ?? "").trim();
  if (!/^\d{4,6}$/.test(pin)) return { error: "Enter your 4–6 digit PIN." };
  const staff = await db.staff.findFirst({ where: { id: String(form.get("staffId")), active: true } });
  if (!staff || !verifyPin(pin, staff.pinHash)) return { error: "Wrong PIN. Try again." };
  await createSession(staff.id);
  redirect(home(areaOf(form), staff.role));
}

export type PhoneCheck = { phone?: string; error?: string };

/** Step 1: only send an OTP to numbers that belong to an active staff member. */
export async function checkStaffPhone(raw: string): Promise<PhoneCheck> {
  const phone = toE164(raw);
  if (!phone) return { error: "Enter a 10-digit mobile number." };
  const staff = await db.staff.findFirst({ where: { phone, active: true }, select: { id: true } });
  if (!staff) return { error: "This number isn't registered. Ask the admin to add it." };
  return { phone };
}

/** Step 2: Firebase has confirmed the OTP; sign in whoever owns that number. */
export async function enterWithPhone(idToken: string): Promise<{ error: string }> {
  const phone = await verifiedPhone(idToken);
  if (!phone) return { error: "Couldn't verify the code. Try again." };
  const staff = await db.staff.findFirst({ where: { phone, active: true } });
  if (!staff) return { error: "This number isn't registered. Ask the admin to add it." };
  await createSession(staff.id);
  redirect(ROLE_HOME[staff.role]);
}

export async function logout() {
  await destroySession();
  redirect("/staff");
}
