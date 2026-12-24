"use client";

import type { ConfirmationResult, RecaptchaVerifier } from "firebase/auth";

export const MAX_CODE_TRIES = 5;

const FIREBASE_ERRORS: Record<string, string> = {
  "auth/invalid-verification-code": "That code is wrong. Check the SMS and try again.",
  "auth/code-expired": "This code is no longer valid. Tap “Resend code” to get a new one.",
  "auth/session-expired": "This code is no longer valid. Tap “Resend code” to get a new one.",
  "local/too-many-tries": "Too many wrong codes. Tap “Resend code” to get a new one.",
  "auth/too-many-requests": "Too many tries. Wait a few minutes and try again.",
  "auth/quota-exceeded": "SMS limit reached for today.",
  "auth/billing-not-enabled": "SMS isn't switched on for this project yet.",
  "auth/invalid-phone-number": "That mobile number isn't valid.",
};

export function otpError(e: unknown) {
  const { code = "", triesLeft } = (e ?? {}) as { code?: string; triesLeft?: number };
  console.error("OTP error", e);
  if (code === "auth/invalid-verification-code" && triesLeft !== undefined) {
    return triesLeft > 0
      ? `That code is wrong. ${triesLeft} ${triesLeft === 1 ? "try" : "tries"} left.`
      : FIREBASE_ERRORS["local/too-many-tries"];
  }
  return FIREBASE_ERRORS[code] ?? `Couldn't send the code. Try again. (${code || (e as Error)?.message || "unknown"})`;
}

/** Wrong-code and expired-code errors mean the user should be offered "Resend code" rather than starting over. */
export const needsResend = (e: unknown) =>
  ["auth/code-expired", "auth/session-expired", "local/too-many-tries"].includes((e as { code?: string })?.code ?? "") ||
  (e as { triesLeft?: number })?.triesLeft === 0;

export const otpEnabled = () => Boolean(process.env.NEXT_PUBLIC_FIREBASE_API_KEY);

async function firebaseAuth() {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!;
  const [{ getApps, initializeApp }, authMod] = await Promise.all([import("firebase/app"), import("firebase/auth")]);
  const app =
    getApps()[0] ??
    initializeApp({
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
      authDomain: `${projectId}.firebaseapp.com`,
      projectId,
    });
  const auth = authMod.getAuth(app);
  auth.languageCode = "en";
  return { auth, ...authMod };
}

/** One SMS round-trip: `send` texts the code, `confirm` returns a Google-signed ID token for the server to check. */
export function createOtp(captchaBox: () => HTMLElement) {
  let verifier: RecaptchaVerifier | null = null;
  let confirmation: ConfirmationResult | null = null;
  let tries = 0;
  return {
    async send(e164: string) {
      const { auth, RecaptchaVerifier, signInWithPhoneNumber } = await firebaseAuth();
      // reCAPTCHA tokens are single-use, so every send (including resends) needs a fresh widget in a fresh element.
      verifier?.clear();
      const box = captchaBox();
      box.replaceChildren();
      const slot = document.createElement("div");
      box.append(slot);
      try {
        verifier = new RecaptchaVerifier(auth, slot, { size: "invisible" });
        confirmation = await signInWithPhoneNumber(auth, e164, verifier);
        tries = 0;
      } catch (e) {
        verifier?.clear();
        verifier = null;
        throw e;
      }
    },
    async confirm(code: string) {
      if (!confirmation) throw new Error("Send the code first.");
      if (tries >= MAX_CODE_TRIES) throw Object.assign(new Error("too many tries"), { code: "local/too-many-tries" });
      let cred;
      try {
        cred = await confirmation.confirm(code.trim());
      } catch (e) {
        if ((e as { code?: string })?.code === "auth/invalid-verification-code") {
          tries++;
          throw Object.assign(e as object, { triesLeft: MAX_CODE_TRIES - tries });
        }
        throw e;
      }
      const token = await cred.user.getIdToken();
      const { auth, signOut } = await firebaseAuth();
      await signOut(auth);
      return token;
    },
  };
}
