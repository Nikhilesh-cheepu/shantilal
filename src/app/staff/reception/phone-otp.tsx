"use client";

import { useRef, useState, useTransition } from "react";
import { BadgeCheck, Loader2 } from "lucide-react";
import { createOtp, otpEnabled, otpError } from "@/lib/staff/firebase-client";

const e164 = (raw: string) => {
  const d = raw.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(d) ? `+91${d}` : null;
};

/** Mobile field for a new patient. Reception sends an OTP, the patient reads it out, and the verified token rides along with the form. */
export function PhoneOtp({ defaultPhone, className }: { defaultPhone?: string; className: string }) {
  const [phone, setPhone] = useState(defaultPhone ?? "");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [token, setToken] = useState("");
  const [skip, setSkip] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const captchaBox = useRef<HTMLDivElement>(null);
  const otp = useRef<ReturnType<typeof createOtp> | null>(null);
  const enabled = otpEnabled();
  const verified = Boolean(token) && sentTo === e164(phone);

  const send = () =>
    start(async () => {
      setError(null);
      const to = e164(phone);
      if (!to) return setError("Enter a 10-digit mobile number.");
      try {
        otp.current ??= createOtp(() => captchaBox.current!);
        await otp.current.send(to);
        setSentTo(to);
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
        {enabled && !skip ? (
          verified ? (
            <span className="inline-flex min-h-12 shrink-0 items-center gap-1.5 rounded-xl bg-emerald-50 px-3 text-sm font-bold text-emerald-700 ring-1 ring-emerald-200">
              <BadgeCheck className="size-4" /> Verified
            </span>
          ) : (
            <button type="button" onClick={send} disabled={pending} className={`${button} border border-dept text-dept`}>
              {pending && !sentTo ? <Loader2 className="size-4 animate-spin" /> : sentTo ? "Resend" : "Send OTP"}
            </button>
          )
        ) : null}
      </div>

      {enabled && !skip && sentTo && !verified ? (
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
            disabled={pending || code.length !== 6}
            className={`${button} bg-dept text-white`}
          >
            {pending ? <Loader2 className="size-4 animate-spin" /> : "Verify"}
          </button>
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700">
          {error}
        </p>
      ) : null}

      {enabled ? (
        <label className="flex items-center gap-2 text-sm text-muted">
          <input type="checkbox" name="skipOtp" checked={skip} onChange={(e) => setSkip(e.target.checked)} className="size-4" />
          Patient doesn&apos;t have the phone with them — skip OTP
        </label>
      ) : null}
      <input type="hidden" name="otpToken" value={verified && !skip ? token : ""} />
      {enabled && !skip && !verified ? (
        <input
          required
          value=""
          onChange={() => {}}
          onInvalid={(e) => e.currentTarget.setCustomValidity("Verify the mobile number with OTP, or tick “skip OTP”.")}
          tabIndex={-1}
          aria-hidden
          className="pointer-events-none h-0 w-full opacity-0"
        />
      ) : null}
      <div ref={captchaBox} />
    </div>
  );
}
