import { createHmac, timingSafeEqual } from "node:crypto";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import type { Role } from "@/generated/prisma/enums";
import { openAccess } from "./departments";

const COOKIE = "sh_staff";
/** Same name as STAFF_HINT_COOKIE in components/staff/staff-hint (a client module). */
const STAFF_HINT_COOKIE = "sh_staff_hint";
/** Long session so doctors aren't asked for their PIN all day. */
const MAX_AGE = 60 * 60 * 14;

function secret() {
  const s = process.env.STAFF_SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("STAFF_SESSION_SECRET must be set (32+ chars)");
  return s;
}

function sign(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export async function createSession(staffId: string) {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  const payload = `${staffId}.${exp}`;
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/staff",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  const jar = await cookies();
  jar.delete({ name: COOKIE, path: "/staff" });
  jar.delete({ name: STAFF_HINT_COOKIE, path: "/" });
}

async function readSession() {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  const [staffId, exp, sig] = raw.split(".");
  if (!staffId || !exp || !sig) return null;
  const expected = Buffer.from(sign(`${staffId}.${exp}`));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  await io();
  if (Number(exp) < Date.now() / 1000) return null;
  return staffId;
}

export async function getStaff() {
  const id = await readSession();
  if (!id) return null;
  return db.staff.findFirst({
    where: { id, active: true },
    select: { id: true, name: true, role: true, username: true, credential: true, department: true },
  });
}

export type SessionStaff = NonNullable<Awaited<ReturnType<typeof getStaff>>>;

export const ROLE_HOME: Record<Role, string> = {
  ADMIN: "/staff/admin",
  RECEPTION: "/staff/reception",
  DOCTOR: "/staff/doctor",
  PHARMACY: "/staff/pharmacy",
  LAB: "/staff/lab",
  NURSE: "/staff/ipd",
};

/** Redirects to the picker if signed out, or to the staff member's own screen if the role isn't allowed. Admin may open everything; open-access testing opens everything except admin-only screens. */
export async function requireStaff(roles?: Role[]): Promise<SessionStaff> {
  const staff = await getStaff();
  if (!staff) redirect("/staff");
  const adminOnly = roles?.every((r) => r === "ADMIN");
  if (roles && (adminOnly || !openAccess()) && staff.role !== "ADMIN" && !roles.includes(staff.role)) redirect(ROLE_HOME[staff.role]);
  return staff;
}
