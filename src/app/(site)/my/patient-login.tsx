"use client";

import { useRef, useState, useTransition } from "react";
import { Loader2, ShieldCheck } from "lucide-react";
import { ResendCode } from "@/components/staff/resend-code";
import { createOtp, needsResend, otpEnabled, otpError } from "@/lib/staff/firebase-client";
import { toE164 } from "@/lib/staff/phone";
import { patientLogin } from "./actions";

export function PatientLogin() {
  const [step, setStep] = useState<"phone" | "code">("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sentAt, setSentAt] = useState(0);
  const [mustResend, setMustResend] = useState(false);
  const [pending, start] = useTransition();
  const captchaBox = useRef<HTMLDivElement>(null);
  const otp = useRef<ReturnType<typeof createOtp> | null>(null);

  if (!otpEnabled()) {
    return <p className="mt-6 text-muted">Patient login is not available right now. Please call the hospital.</p>;
  }

  const sendCode = () =>
    start(async () => {
      setError(null);
      const e164 = toE164(phone);
      if (!e164) return setError("Enter the 10-digit mobile number you gave at the hospital.");
      try {
        otp.current ??= createOtp(() => captchaBox.current!);
        await otp.current.send(e164);
        setStep("code");
        setCode("");
        setSentAt(Date.now());
        setMustResend(false);
      } catch (e) {
        setError(otpError(e));
      }
    });

  const confirmCode = () =>
    start(async () => {
      setError(null);
      try {
        const token = await otp.current!.confirm(code);
        const res = await patientLogin(token);
        if (res?.error) setError(res.error);
      } catch (e) {
        setError(otpError(e));
        setMustResend(needsResend(e));
        setCode("");
      }
    });

  const input =
    "w-full rounded-2xl border border-line bg-white px-4 py-3.5 text-lg outline-none focus:border-teal-600 focus:ring-4 focus:ring-teal-600/15";

  return (
    <section className="mt-8 w-full max-w-md rounded-3xl bg-white p-6 shadow-sm ring-1 ring-line">
      <form
        className="flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (step === "phone") sendCode();
          else confirmCode();
        }}
      >
        {step === "phone" ? (
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">Mobile number</span>
            <span className="flex items-center gap-2">
              <span className="rounded-2xl border border-line bg-alabaster px-3 py-3.5 text-lg font-semibold text-muted">+91</span>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                placeholder="98765 43210"
                required
                className={input}
              />
            </span>
          </label>
        ) : (
          <>
            <p className="text-sm text-muted">
              Enter the 6-digit code we sent by SMS.{" "}
              <button
                type="button"
                className="font-semibold text-teal-700 underline"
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
              required={!mustResend}
              className={`${input} text-center tracking-[0.5em]`}
            />
            <ResendCode sentAt={sentAt} onResend={sendCode} disabled={pending} urgent={mustResend} className="self-start text-teal-700" />
          </>
        )}
        {error ? (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700">
            {error}
          </p>
        ) : null}
        <button
          disabled={pending || (step === "code" && mustResend)}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-obsidian py-3 text-base font-bold text-white disabled:opacity-60"
        >
          {pending ? <Loader2 className="size-4 animate-spin" /> : null}
          {step === "phone" ? "Send code" : "See my records"}
        </button>
      </form>
      <p className="mt-4 flex gap-2 text-xs text-muted">
        <ShieldCheck className="size-4 shrink-0 text-emerald-600" aria-hidden />
        Only someone with this phone can see these records. Everyone registered on this number (your family) will be shown.
      </p>
      <div ref={captchaBox} />
    </section>
  );
}
