import { createHmac, timingSafeEqual } from "node:crypto";
import { io } from "next/cache";
import { cookies } from "next/headers";

const COOKIE = "sh_patient";
const MAX_AGE = 60 * 60 * 24 * 30;

function sign(payload: string) {
  const s = process.env.STAFF_SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("STAFF_SESSION_SECRET must be set (32+ chars)");
  return createHmac("sha256", `patient-session:${s}`).update(payload).digest("base64url");
}

/** Signs in a patient by the 10-digit mobile they proved with an OTP. Everyone registered on that number (family) is visible. */
export async function createPatientSession(phone10: string) {
  const payload = `${phone10}.${Math.floor(Date.now() / 1000) + MAX_AGE}`;
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroyPatientSession() {
  (await cookies()).delete({ name: COOKIE, path: "/" });
}

/** The signed-in mobile number (10 digits), or null. */
export async function patientPhone() {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  const [phone, exp, sig] = raw.split(".");
  if (!phone || !exp || !sig) return null;
  const expected = Buffer.from(sign(`${phone}.${exp}`));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  await io();
  if (Number(exp) < Date.now() / 1000) return null;
  return phone;
}
