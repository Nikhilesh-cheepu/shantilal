"use client";

import { useRef, useState, useTransition } from "react";
import { CheckCircle2, ClipboardList, FlaskConical, HeartPulse, Loader2, Pill, Smartphone, Stethoscope } from "lucide-react";
import { ResendCode } from "@/components/staff/resend-code";
import { createOtp, needsResend, otpEnabled, otpError } from "@/lib/staff/firebase-client";
import { cn } from "@/lib/utils";
import { checkStaffPhone, enterWithPhone, requestAccess } from "./_actions/auth";

type Doctor = { id: string; name: string; department: string | null };

const ROLES = [
  { value: "DOCTOR", label: "Doctor", icon: Stethoscope },
  { value: "RECEPTION", label: "Reception", icon: ClipboardList },
  { value: "PHARMACY", label: "Pharmacy", icon: Pill },
  { value: "LAB", label: "Lab", icon: FlaskConical },
  { value: "NURSE", label: "Nurse", icon: HeartPulse },
] as const;

const NOT_LISTED = "__other";

export function PhoneLogin({ doctors }: { doctors: Doctor[] }) {
  const [step, setStep] = useState<"phone" | "code" | "details" | "pending">("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [role, setRole] = useState("");
  const [doctorId, setDoctorId] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sentAt, setSentAt] = useState(0);
  const [mustResend, setMustResend] = useState(false);
  const [pending, start] = useTransition();
  const captchaBox = useRef<HTMLDivElement>(null);
  const otp = useRef<ReturnType<typeof createOtp> | null>(null);
  const token = useRef("");

  if (!otpEnabled()) return null;

  const sendCode = () =>
    start(async () => {
      setError(null);
      const check = await checkStaffPhone(phone);
      if (!check.phone) return setError(check.error ?? "Try again.");
      try {
        otp.current ??= createOtp(() => captchaBox.current!);
        await otp.current.send(check.phone);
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
        token.current = await otp.current!.confirm(code);
        const res = await enterWithPhone(token.current);
        if (res?.needsDetails) setStep("details");
        else if (res?.pending) {
          setName(res.pending);
          setStep("pending");
        } else if (res?.error) setError(res.error);
      } catch (e) {
        setError(otpError(e));
        setMustResend(needsResend(e));
        setCode("");
      }
    });

  const sendRequest = () =>
    start(async () => {
      setError(null);
      const pickDoctor = role === "DOCTOR" && doctorId && doctorId !== NOT_LISTED;
      const res = await requestAccess(token.current, {
        role,
        staffId: pickDoctor ? doctorId : undefined,
        name: pickDoctor ? undefined : name,
      });
      if (res.pending) {
        setName(res.pending);
        setStep("pending");
      } else setError(res.error ?? "Try again.");
    });

  const input =
    "w-full rounded-2xl border border-line bg-white px-4 py-3.5 text-lg outline-none focus:border-trust focus:ring-4 focus:ring-trust/15";

  if (step === "pending") {
    return (
      <section className="mt-5 w-full max-w-md rounded-3xl bg-white/85 p-5 shadow-sm ring-1 ring-line backdrop-blur short:mt-3 short:p-4">
        <p className="flex items-center gap-2 font-bold text-emerald-700">
          <CheckCircle2 className="size-5" /> Request sent
        </p>
        <p className="mt-2 text-sm text-muted">
          Thanks, {name}. The admin will approve your access. Once they do, log in again with this number.
        </p>
      </section>
    );
  }

  const typeName = role && (role !== "DOCTOR" || doctorId === NOT_LISTED || !doctors.length);

  return (
    <section className="mt-5 w-full max-w-md rounded-3xl bg-white/85 p-5 shadow-sm ring-1 ring-line backdrop-blur short:mt-3 short:p-4">
      <p className="flex items-center gap-2 font-bold">
        <Smartphone className="size-5 text-trust" />
        {step === "details" ? "Number verified. Who are you?" : "Log in with your mobile number"}
      </p>
      <form
        className="mt-3 flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (step === "phone") sendCode();
          else if (step === "code") confirmCode();
          else sendRequest();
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
        ) : step === "code" ? (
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
              required={!mustResend}
              className={`${input} text-center tracking-[0.5em]`}
            />
            <ResendCode sentAt={sentAt} onResend={sendCode} disabled={pending} urgent={mustResend} className="self-start text-trust" />
          </>
        ) : (
          <>
            <fieldset>
              <legend className="mb-2 text-sm text-muted">I work as…</legend>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {ROLES.map((r) => (
                  <label
                    key={r.value}
                    className={cn(
                      "flex min-h-16 cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border bg-white p-2 text-xs font-bold transition",
                      role === r.value ? "border-trust bg-trust/10 text-trust ring-2 ring-trust/20" : "border-line",
                    )}
                  >
                    <input
                      type="radio"
                      name="role"
                      value={r.value}
                      checked={role === r.value}
                      onChange={() => setRole(r.value)}
                      className="sr-only"
                      required
                    />
                    <r.icon className="size-5" aria-hidden />
                    {r.label}
                  </label>
                ))}
              </div>
            </fieldset>
            {role === "DOCTOR" && doctors.length ? (
              <select
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                required
                aria-label="Your name"
                className={input}
              >
                <option value="" disabled>
                  Choose your name…
                </option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                    {d.department ? ` · ${d.department}` : ""}
                  </option>
                ))}
                <option value={NOT_LISTED}>My name isn&apos;t in the list</option>
              </select>
            ) : null}
            {typeName ? (
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                placeholder={role === "DOCTOR" ? "Dr. Full name" : "Your full name"}
                aria-label="Your full name"
                required
                className={input}
              />
            ) : null}
          </>
        )}
        {error ? (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700">
            {error}
          </p>
        ) : null}
        <button
          disabled={pending || (step === "code" && mustResend)}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-trust py-3 text-base font-bold text-white disabled:opacity-60"
        >
          {pending ? <Loader2 className="size-4 animate-spin" /> : null}
          {step === "phone" ? "Send code" : step === "code" ? "Log in" : "Send request to admin"}
        </button>
      </form>
      <div ref={captchaBox} />
    </section>
  );
}
