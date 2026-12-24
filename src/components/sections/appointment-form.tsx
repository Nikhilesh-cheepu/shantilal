"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, MessageCircle } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { trackConversion } from "@/lib/analytics";
import { getAttribution } from "@/lib/attribution";
import { appointmentSchema, departmentOptions, slots, type AppointmentInput } from "@/lib/appointment";
import { cn } from "@/lib/utils";

type Result = { ok: true; whatsappUrl?: string } | { ok: false; error: string };

const field =
  "w-full rounded-2xl border border-line bg-white px-4 py-3.5 text-base outline-none pointer-fine:text-[0.95rem] transition placeholder:text-muted/60 focus:border-trust focus:ring-4 focus:ring-trust/10";

export function AppointmentForm({ defaultDepartment = "general", className }: { defaultDepartment?: string; className?: string }) {
  const [result, setResult] = useState<Result | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AppointmentInput>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: { department: defaultDepartment, preferredSlot: "morning" },
  });

  async function onSubmit(values: AppointmentInput) {
    setResult(null);
    try {
      const res = await fetch("/api/appointment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, attribution: getAttribution() }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string; whatsappUrl?: string };
      if (!res.ok || !data.ok) {
        setResult({ ok: false, error: data.error ?? "Something went wrong. Please call us." });
        return;
      }
      trackConversion("appointment", { department: values.department, slot: values.preferredSlot, page_path: window.location.pathname });
      setResult({ ok: true, whatsappUrl: data.whatsappUrl });
      reset({ department: defaultDepartment, preferredSlot: "morning" });
    } catch {
      setResult({ ok: false, error: "Network error. Please call us directly." });
    }
  }

  if (result?.ok) {
    return (
      <div className={cn("rounded-3xl border border-emerald/30 bg-emerald/5 p-8", className)} role="status">
        <CheckCircle2 className="size-10 text-emerald" aria-hidden />
        <h3 className="mt-4 text-2xl font-extrabold tracking-tight">Request received</h3>
        <p className="mt-2 text-muted">
          Our team will call you shortly to confirm your appointment. For anything urgent, please call us directly.
        </p>
        {result.whatsappUrl ? (
          <a
            href={result.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackConversion("whatsapp", { placement: "appointment_success" })}
            className="btn btn-whatsapp mt-6"
          >
            <MessageCircle className="size-4" aria-hidden /> Also confirm on WhatsApp
          </a>
        ) : null}
        <button type="button" onClick={() => setResult(null)} className="mt-4 block text-sm font-semibold underline underline-offset-4">
          Book another request
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className={cn("space-y-4", className)} aria-label="Appointment request">
      {/* honeypot */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" error={errors.name?.message}>
          <input {...register("name")} autoComplete="name" placeholder="Your name" className={field} />
        </Field>
        <Field label="Mobile number" error={errors.phone?.message}>
          <input {...register("phone")} type="tel" inputMode="tel" autoComplete="tel" placeholder="98XXXXXXXX" className={field} />
        </Field>
      </div>

      <Field label="Department" error={errors.department?.message}>
        <select {...register("department")} className={field}>
          {departmentOptions.map((d) => (
            <option key={d.value} value={d.value}>
              {d.label}
            </option>
          ))}
        </select>
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Preferred date (optional)" error={errors.preferredDate?.message}>
          <input {...register("preferredDate")} type="date" className={field} />
        </Field>
        <Field label="Preferred time" error={errors.preferredSlot?.message}>
          <select {...register("preferredSlot")} className={field}>
            {slots.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Anything we should know? (optional)" error={errors.message?.message}>
        <textarea {...register("message")} rows={3} placeholder="Symptoms, existing reports, etc." className={field} />
      </Field>

      {result && !result.ok ? (
        <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {result.error}
        </p>
      ) : null}

      <button type="submit" disabled={isSubmitting} className="btn btn-primary w-full disabled:opacity-60">
        {isSubmitting ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
        {isSubmitting ? "Sending…" : "Request a callback"}
      </button>
      <p className="text-center text-xs text-muted">We&apos;ll call you back to confirm. For emergencies, call us — don&apos;t wait for a callback.</p>
    </form>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      {children}
      {error ? (
        <span role="alert" className="mt-1.5 block text-xs font-medium text-red-600">
          {error}
        </span>
      ) : null}
    </label>
  );
}
