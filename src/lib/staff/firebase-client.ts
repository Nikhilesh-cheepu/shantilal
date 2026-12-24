"use client";

import type { ConfirmationResult, RecaptchaVerifier } from "firebase/auth";

const FIREBASE_ERRORS: Record<string, string> = {
  "auth/invalid-verification-code": "That code is wrong. Check the SMS and try again.",
  "auth/code-expired": "That code has expired. Send a new one.",
  "auth/too-many-requests": "Too many tries. Wait a few minutes and try again.",
  "auth/quota-exceeded": "SMS limit reached for today.",
  "auth/billing-not-enabled": "SMS isn't switched on for this project yet.",
  "auth/invalid-phone-number": "That mobile number isn't valid.",
};

export function otpError(e: unknown) {
  const code = (e as { code?: string })?.code ?? "";
  console.error("OTP error", e);
  return FIREBASE_ERRORS[code] ?? `Couldn't send the code. Try again. (${code || (e as Error)?.message || "unknown"})`;
}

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
  return {
    async send(e164: string) {
      const { auth, RecaptchaVerifier, signInWithPhoneNumber } = await firebaseAuth();
      try {
        verifier ??= new RecaptchaVerifier(auth, captchaBox(), { size: "invisible" });
        confirmation = await signInWithPhoneNumber(auth, e164, verifier);
      } catch (e) {
        verifier?.clear();
        verifier = null;
        throw e;
      }
    },
    async confirm(code: string) {
      if (!confirmation) throw new Error("Send the code first.");
      const cred = await confirmation.confirm(code.trim());
      const token = await cred.user.getIdToken();
      const { auth, signOut } = await firebaseAuth();
      await signOut(auth);
      return token;
    },
  };
}
