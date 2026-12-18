"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { DEPT, openAccess, type AreaKey } from "@/lib/staff/departments";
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

export async function logout() {
  await destroySession();
  redirect("/staff");
}
