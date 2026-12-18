import { createHmac, timingSafeEqual } from "node:crypto";

/** What a patient link opens: an OPD visit, a bill, or an admission (discharge summary). */
export type ShareKind = "v" | "b" | "a";

function signature(kind: ShareKind, id: string) {
  const secret = process.env.STAFF_SESSION_SECRET;
  if (!secret) throw new Error("STAFF_SESSION_SECRET must be set");
  return createHmac("sha256", `patient-link:${secret}`).update(`${kind}:${id}`).digest("base64url").slice(0, 22);
}

/** Read-only link for the patient. Signed, so it can't be guessed from an id; anyone holding it can view. */
export function sharePath(kind: ShareKind, id: string) {
  return `/r/${kind}${id}.${signature(kind, id)}`;
}

export function readShareToken(token: string): { kind: ShareKind; id: string } | null {
  const m = /^([vba])([a-z0-9]{10,40})\.([\w-]{22})$/.exec(token);
  if (!m) return null;
  const kind = m[1] as ShareKind;
  const id = m[2]!;
  const expected = Buffer.from(signature(kind, id));
  const given = Buffer.from(m[3]!);
  return expected.length === given.length && timingSafeEqual(expected, given) ? { kind, id } : null;
}

/** wa.me deep link — opens WhatsApp on the phone/desktop with the message ready to send. */
export function whatsappUrl(phone: string, text: string) {
  const digits = phone.replace(/\D/g, "").slice(-10);
  return `https://wa.me/91${digits}?text=${encodeURIComponent(text)}`;
}
