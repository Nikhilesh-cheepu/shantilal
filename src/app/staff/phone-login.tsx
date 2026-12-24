"use client";

import { useRef, useState, useTransition } from "react";
import { CheckCircle2, Loader2, Smartphone } from "lucide-react";
import { createOtp, otpEnabled, otpError } from "@/lib/staff/firebase-client";
import { checkStaffPhone, enterWithPhone } from "./_actions/auth";

export function PhoneLogin() {
  const [step, setStep] = useState<"phone" | "code" | "pending">("phone");
  const [phone, setPhone] = useState("");
  const [known, setKnown] = useState(true);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const captchaBox = useRef<HTMLDivElement>(null);
  const otp = useRef<ReturnType<typeof createOtp> | null>(null);

  if (!otpEnabled()) return null;

  const sendCode = () =>
    start(async () => {
      setError(null);
      const check = await checkStaffPhone(phone);
      if (!check.phone) return setError(check.error ?? "Try again.");
      if (!check.known && name.trim().length < 2) {
        setKnown(false);
        return setError(known ? null : "Enter your name.");
      }
      try {
        otp.current ??= createOtp(() => captchaBox.current!);
        await otp.current.send(check.phone);
        setStep("code");
      } catch (e) {
        setError(otpError(e));
      }
    });

  const confirmCode = () =>
    start(async () => {
      setError(null);
      try {
        const token = await otp.current!.confirm(code);
        const res = await enterWithPhone(token, known ? undefined : name);
        if (res?.pending) {
          setName(res.pending);
          setStep("pending");
        } else if (res?.error) setError(res.error);
      } catch (e) {
        setError(otpError(e));
      }
    });

  const input =
    "w-full rounded-2xl border border-line bg-white px-4 py-3.5 text-lg outline-none focus:border-trust focus:ring-4 focus:ring-trust/15";

  if (step === "pending") {
    return (
      <section className="mt-5 w-full max-w-md rounded-3xl bg-white/85 p-5 shadow-sm ring-1 ring-line backdrop-blur short:mt-3 short:p-4">
        <p className="flex items-center gap-2 font-bold text-emerald-700">
          <CheckCircle2 className="size-5" /> Number verified
        </p>
        <p className="mt-2 text-sm text-muted">
          Thanks, {name}. The admin will give you access. Once they do, log in again with this number.
        </p>
      </section>
    );
  }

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
          <>
            <div className="flex items-center gap-2">
              <span className="rounded-2xl border border-line bg-alabaster px-3 py-3.5 text-lg font-semibold text-muted">+91</span>
              <input
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setKnown(true);
                }}
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                placeholder="98765 43210"
                aria-label="Mobile number"
                required
                className={input}
              />
            </div>
            {!known ? (
              <label className="block">
                <span className="mb-1 block text-sm text-muted">New here? Enter your name and the admin will give you access.</span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                  placeholder="Your full name"
                  autoFocus
                  required
                  className={input}
                />
              </label>
            ) : null}
          </>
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
