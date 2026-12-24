"use client";

import { useRef, useState, useTransition } from "react";
import { Loader2, Smartphone } from "lucide-react";
import type { ConfirmationResult, RecaptchaVerifier } from "firebase/auth";
import { checkStaffPhone, enterWithPhone } from "./_actions/auth";

const FIREBASE_ERRORS: Record<string, string> = {
  "auth/invalid-verification-code": "That code is wrong. Check the SMS and try again.",
  "auth/code-expired": "That code has expired. Send a new one.",
  "auth/too-many-requests": "Too many tries. Wait a few minutes and try again.",
  "auth/quota-exceeded": "SMS limit reached for today. Use your PIN for now.",
  "auth/billing-not-enabled": "SMS login isn't switched on yet. Use your PIN for now.",
};

function message(e: unknown) {
  const code = (e as { code?: string })?.code ?? "";
  return FIREBASE_ERRORS[code] ?? "Couldn't send the code. Try again.";
}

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

export function PhoneLogin() {
  const [step, setStep] = useState<"phone" | "code">("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const confirmation = useRef<ConfirmationResult | null>(null);
  const verifier = useRef<RecaptchaVerifier | null>(null);
  const captchaBox = useRef<HTMLDivElement>(null);

  if (!process.env.NEXT_PUBLIC_FIREBASE_API_KEY) return null;

  const sendCode = () =>
    start(async () => {
      setError(null);
      const check = await checkStaffPhone(phone);
      if (!check.phone) return setError(check.error ?? "Try again.");
      try {
        const { auth, RecaptchaVerifier, signInWithPhoneNumber } = await firebaseAuth();
        verifier.current ??= new RecaptchaVerifier(auth, captchaBox.current!, { size: "invisible" });
        confirmation.current = await signInWithPhoneNumber(auth, check.phone, verifier.current);
        setStep("code");
      } catch (e) {
        verifier.current?.clear();
        verifier.current = null;
        setError(message(e));
      }
    });

  const confirmCode = () =>
    start(async () => {
      setError(null);
      try {
        const cred = await confirmation.current!.confirm(code.trim());
        const token = await cred.user.getIdToken();
        const { auth, signOut } = await firebaseAuth();
        await signOut(auth);
        const res = await enterWithPhone(token);
        if (res?.error) setError(res.error);
      } catch (e) {
        setError(message(e));
      }
    });

  const input =
    "w-full rounded-2xl border border-line bg-white px-4 py-3.5 text-lg outline-none focus:border-trust focus:ring-4 focus:ring-trust/15";

  return (
    <section className="mt-5 w-full max-w-md rounded-3xl bg-white/85 p-5 shadow-sm ring-1 ring-line backdrop-blur short:mt-3 short:p-4">
      <p className="flex items-center gap-2 font-bold">
        <Smartphone className="size-5 text-trust" /> Log in with your mobile number
      </p>
      <form
        className="mt-3 flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (step === "phone") sendCode();
          else confirmCode();
        }}
      >
        {step === "phone" ? (
          <div className="flex items-center gap-2">
            <span className="rounded-2xl border border-line bg-alabaster px-3 py-3.5 text-lg font-semibold text-muted">+91</span>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder="98765 43210"
              aria-label="Mobile number"
              required
              className={input}
            />
          </div>
        ) : (
          <>
            <p className="text-sm text-muted">
              Enter the 6-digit code sent by SMS.{" "}
              <button
                type="button"
                className="font-semibold text-trust underline"
                onClick={() => {
                  setStep("phone");
                  setCode("");
                  setError(null);
                }}
              >
                Change number
              </button>
            </p>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="••••••"
              aria-label="OTP code"
              autoFocus
              required
              className={`${input} text-center tracking-[0.5em]`}
            />
          </>
        )}
        {error ? (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700">
            {error}
          </p>
        ) : null}
        <button
          disabled={pending}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-trust py-3 text-base font-bold text-white disabled:opacity-60"
        >
          {pending ? <Loader2 className="size-4 animate-spin" /> : null}
          {step === "phone" ? "Send code" : "Log in"}
        </button>
      </form>
      <div ref={captchaBox} />
    </section>
  );
}
