import { headers } from "next/headers";

/** Origin of the current request — QR codes must point at whichever host staff are using. */
export async function getOrigin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export const slipUrl = (origin: string, uhid: string) => `${origin}/staff/p/${uhid}`;
