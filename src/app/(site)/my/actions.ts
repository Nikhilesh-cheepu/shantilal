"use server";

import { redirect } from "next/navigation";
import { createPatientSession, destroyPatientSession } from "@/lib/patient-session";
import { verifiedPhone } from "@/lib/staff/firebase-token";

export async function patientLogin(idToken: string): Promise<{ error?: string }> {
  const phone = await verifiedPhone(idToken);
  if (!phone?.startsWith("+91")) return { error: "Couldn't verify the code. Try again." };
  await createPatientSession(phone.slice(3));
  redirect("/my");
}

export async function patientLogout() {
  await destroyPatientSession();
  redirect("/my");
}
