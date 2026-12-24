"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { DEPT, openAccess, type AreaKey } from "@/lib/staff/departments";
import { verifiedPhone } from "@/lib/staff/firebase-token";
import { toE164 } from "@/lib/staff/phone";
import { verifyPin } from "@/lib/staff/pin";
import { ROLE_HOME, createSession, destroySession, getStaff } from "@/lib/staff/session";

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
  const me = await getStaff();
  if (me && (me.role === "ADMIN" || me.role === role)) redirect(DEPT[area].href);
  if (!openAccess() && role !== "ADMIN") redirect("/staff");
  if (openAccess() && role !== "ADMIN") {
    const people = await db.staff.findMany({ where: { role, active: true }, select: { id: true }, take: 2 });
    if (people.length === 1) {
      await createSession(people[0]!.id);
      redirect(DEPT[area].href);
    }
  }
  redirect(`/staff/enter/${area.toLowerCase()}`);
}

/** Open access only: enter as the chosen person without a PIN. Admin always needs the PIN. */
export async function enterAs(form: FormData) {
  if (!openAccess()) redirect("/staff");
  const staff = await db.staff.findFirst({ where: { id: String(form.get("staffId")), active: true } });
  if (!staff || staff.role === "ADMIN") redirect("/staff");
  await createSession(staff.id);
  redirect(home(areaOf(form), staff.role));
}

export async function enterWithPin(_prev: PinState, form: FormData): Promise<PinState> {
  const pin = String(form.get("pin") ?? "").trim();
  if (!/^\d{4,6}$/.test(pin)) return { error: "Enter your 4–6 digit PIN." };
  const staff = await db.staff.findFirst({ where: { id: String(form.get("staffId")), active: true } });
  if (!staff || !verifyPin(pin, staff.pinHash)) return { error: "Wrong PIN. Try again." };
  if (!openAccess() && staff.role !== "ADMIN") return { error: "Staff log in with their mobile number." };
  await createSession(staff.id);
  redirect(home(areaOf(form), staff.role));
}

export type PhoneCheck = { phone?: string; known?: boolean; error?: string };

/** Step 1: normalise the number and say whether it already has access, so new people can be asked their name. */
export async function checkStaffPhone(raw: string): Promise<PhoneCheck> {
  const phone = toE164(raw);
  if (!phone) return { error: "Enter a 10-digit mobile number." };
  const staff = await db.staff.findUnique({ where: { phone }, select: { active: true } });
  if (staff && !staff.active) return { error: "This account is disabled. Ask the admin." };
  return { phone, known: Boolean(staff) };
}

export type PhoneLoginResult = { error?: string; pending?: string };

/** Step 2: Firebase has confirmed the OTP. Staff go to their screen; new numbers wait for the admin to grant access. */
export async function enterWithPhone(idToken: string, rawName?: string): Promise<PhoneLoginResult> {
  const phone = await verifiedPhone(idToken);
  if (!phone) return { error: "Couldn't verify the code. Try again." };
  const staff = await db.staff.findUnique({ where: { phone } });
  if (staff?.active) {
    await createSession(staff.id);
    redirect(ROLE_HOME[staff.role]);
  }
  if (staff) return { error: "This account is disabled. Ask the admin." };
  const name = (rawName ?? "").trim().slice(0, 80);
  const request = await db.accessRequest.findUnique({ where: { phone } });
  if (!request && name.length < 2) return { error: "Enter your name." };
  await db.accessRequest.upsert({
    where: { phone },
    create: { phone, name },
    update: name.length >= 2 ? { name } : {},
  });
  return { pending: name.length >= 2 ? name : request!.name };
}

export async function logout() {
  await destroySession();
  redirect("/staff");
}
