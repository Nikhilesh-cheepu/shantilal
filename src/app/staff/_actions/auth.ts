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

export type PhoneLoginResult = { error?: string; pending?: string; needsDetails?: boolean };

/** Step 2: Firebase has confirmed the OTP. Staff go to their screen; new numbers say who they are and wait for the admin. */
export async function enterWithPhone(idToken: string): Promise<PhoneLoginResult> {
  const phone = await verifiedPhone(idToken);
  if (!phone) return { error: "Couldn't verify the code. Try again." };
  const staff = await db.staff.findUnique({ where: { phone } });
  if (staff?.active) {
    await createSession(staff.id);
    redirect(ROLE_HOME[staff.role]);
  }
  if (staff) return { error: "This account is disabled. Ask the admin." };
  const request = await db.accessRequest.findUnique({ where: { phone } });
  return request ? { pending: request.name } : { needsDetails: true };
}

const SIGNUP_ROLES = ["DOCTOR", "RECEPTION", "PHARMACY", "LAB", "NURSE"] as const;

/** Step 3 for new numbers: "I am a doctor (pick your name)" or "I am reception/pharmacy/… (type your name)". */
export async function requestAccess(
  idToken: string,
  input: { role: string; name?: string; staffId?: string },
): Promise<PhoneLoginResult> {
  const phone = await verifiedPhone(idToken);
  if (!phone) return { error: "Your login expired. Send a new code." };
  if (await db.staff.findUnique({ where: { phone } })) return { error: "This number already has access. Log in again." };
  const role = SIGNUP_ROLES.find((r) => r === input.role);
  if (!role) return { error: "Choose what you work as." };

  let name = (input.name ?? "").trim().slice(0, 80);
  let staffId: string | null = null;
  if (role === "DOCTOR" && input.staffId) {
    const doctor = await db.staff.findFirst({
      where: { id: input.staffId, role: "DOCTOR", phone: null },
      select: { id: true, name: true },
    });
    if (!doctor) return { error: "That doctor already has a login. Ask the admin." };
    staffId = doctor.id;
    name = doctor.name;
  }
  if (name.length < 2) return { error: role === "DOCTOR" ? "Choose your name from the list." : "Enter your full name." };

  await db.accessRequest.upsert({
    where: { phone },
    create: { phone, name, role, staffId },
    update: { name, role, staffId },
  });
  return { pending: name };
}

export async function logout() {
  await destroySession();
  redirect("/staff");
}
