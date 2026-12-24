"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { BadgeCheck, Loader2, Users } from "lucide-react";
import { ResendCode } from "@/components/staff/resend-code";
import { createOtp, needsResend, otpEnabled, otpError } from "@/lib/staff/firebase-client";
import { patientsOnPhone } from "../_actions/reception";

const e164 = (raw: string) => {
  const d = raw.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(d) ? `+91${d}` : null;
};

type Known = Awaited<ReturnType<typeof patientsOnPhone>> & { phone: string };
const sexShort = { MALE: "M", FEMALE: "F", OTHER: "O" } as const;

/**
 * Mobile field for a new patient. Reception sends an OTP, the patient reads it out, and the verified token rides along
 * with the form. A number already verified for another family member needs no new OTP.
 */
export function PhoneOtp({ defaultPhone, className }: { defaultPhone?: string; className: string }) {
  const [phone, setPhone] = useState(defaultPhone ?? "");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [sentAt, setSentAt] = useState(0);
  const [code, setCode] = useState("");
  const [token, setToken] = useState("");
  const [mustResend, setMustResend] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [known, setKnown] = useState<Known | null>(null);
  const [pending, start] = useTransition();
  const captchaBox = useRef<HTMLDivElement>(null);
  const otp = useRef<ReturnType<typeof createOtp> | null>(null);
  const enabled = otpEnabled();
  const to = e164(phone);
  const familyVerified = Boolean(to && known?.phone === to && known.verified);
  const otpVerified = Boolean(token) && sentTo === to;
  const verified = otpVerified || familyVerified;
  const sameNumber = known?.phone === to ? known.patients : [];

  useEffect(() => {
    if (!to) return;
    let live = true;
    patientsOnPhone(to).then((r) => live && setKnown({ ...r, phone: to }));
    return () => {
      live = false;
    };
  }, [to]);

  const send = () =>
    start(async () => {
      setError(null);
      if (!to) return setError("Enter a 10-digit mobile number.");
      try {
        otp.current ??= createOtp(() => captchaBox.current!);
        await otp.current.send(to);
        setSentTo(to);
        setSentAt(Date.now());
        setMustResend(false);
        setToken("");
        setCode("");
      } catch (e) {
        setError(otpError(e));
      }
    });

  const confirm = () =>
    start(async () => {
      setError(null);
      try {
        setToken(await otp.current!.confirm(code));
      } catch (e) {
        setError(otpError(e));
        setMustResend(needsResend(e));
        setCode("");
      }
    });

  const button = "min-h-12 shrink-0 rounded-xl px-4 text-sm font-bold disabled:opacity-60";

  return (
    <div className="space-y-2">
      <span className="mb-1 block text-sm font-semibold">Mobile number</span>
      <div className="flex gap-2">
        <input
          name="phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
          type="tel"
          inputMode="tel"
          className={className}
          placeholder="10-digit mobile"
          aria-label="Mobile number"
        />
        {enabled ? (
          verified ? (
            <span className="inline-flex min-h-12 shrink-0 items-center gap-1.5 rounded-xl bg-emerald-50 px-3 text-sm font-bold text-emerald-700 ring-1 ring-emerald-200">
              <BadgeCheck className="size-4" /> Verified
            </span>
          ) : !sentTo || sentTo !== to ? (
            <button type="button" onClick={send} disabled={pending} className={`${button} border border-dept text-dept`}>
              {pending ? <Loader2 className="size-4 animate-spin" /> : "Send OTP"}
            </button>
          ) : null
        ) : null}
      </div>

      {sameNumber.length ? (
        <div className="rounded-xl bg-sky-50 p-3 text-sm ring-1 ring-sky-200">
          <p className="flex items-center gap-1.5 font-bold text-sky-900">
            <Users className="size-4" /> Already registered on this number
          </p>
          <ul className="mt-1 text-sky-900">
            {sameNumber.map((p) => (
              <li key={p.id}>
                {p.name} · {p.age ?? "–"}
                {sexShort[p.sex]} · <span className="font-mono text-xs">{p.uhid}</span>
              </li>
            ))}
          </ul>
          <Link
            href={`/staff/reception?q=${to!.slice(3)}`}
            className="mt-2 inline-flex min-h-11 items-center rounded-lg bg-sky-700 px-3 font-bold text-white"
          >
            Check in to a doctor →
          </Link>
          <p className="mt-1 text-xs text-sky-800">
            {familyVerified
              ? "Adding a family member on this number? Fill the form below. No new OTP is needed."
              : "Adding a family member? Verify the number with OTP below."}
          </p>
        </div>
      ) : null}

      {enabled && sentTo && sentTo === to && !verified ? (
        <>
          <div className="flex gap-2">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="6-digit OTP from patient"
              aria-label="OTP code"
              className={`${className} tracking-widest`}
            />
            <button
              type="button"
              onClick={confirm}
              disabled={pending || code.length !== 6 || mustResend}
              className={`${button} bg-dept text-white`}
            >
              {pending ? <Loader2 className="size-4 animate-spin" /> : "Verify"}
            </button>
          </div>
          <ResendCode sentAt={sentAt} onResend={send} disabled={pending} urgent={mustResend} className="text-dept" />
        </>
      ) : null}

      {error ? (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700">
          {error}
        </p>
      ) : null}

      {!verified ? (
        <p className="text-xs text-muted">The patient must read out the OTP sent to their phone before you can save.</p>
      ) : null}
      <input type="hidden" name="otpToken" value={otpVerified ? token : ""} />
      {!verified ? (
        <input
          required
          value=""
          onChange={() => {}}
          onInvalid={(e) => e.currentTarget.setCustomValidity("Verify the patient's mobile number with OTP first.")}
          tabIndex={-1}
          aria-hidden
          className="pointer-events-none h-0 w-full opacity-0"
        />
      ) : null}
      <div ref={captchaBox} />
    </div>
  );
}
