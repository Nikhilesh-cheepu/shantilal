"use client";

import { useActionState, useState } from "react";
import { DoctorSelect } from "@/components/staff/doctor-select";
import { SubmitButton } from "@/components/staff/submit-button";
import { cn } from "@/lib/utils";
import { registerAndCheckIn, type CheckInState } from "../_actions/reception";

const field =
  "w-full rounded-xl border border-line bg-white px-4 py-3 outline-none focus:border-trust focus:ring-4 focus:ring-trust/10";

type Doctor = {
  id: string;
  name: string;
  department: string | null;
  waiting: number;
};

function Choice({
  name,
  options,
  defaultValue,
}: {
  name: string;
  options: [string, string][];
  defaultValue?: string;
}) {
  const [value, setValue] = useState(defaultValue ?? "");
  return (
    <div className="flex gap-2">
      <input type="hidden" name={name} value={value} />
      {options.map(([v, label]) => (
        <button
          key={v}
          type="button"
          onClick={() => setValue(v)}
          aria-pressed={value === v}
          className={cn(
            "flex-1 rounded-xl border px-3 py-3 text-sm font-bold transition",
            value === v
              ? "border-dept bg-dept text-white"
              : "border-line bg-white text-muted",
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export function NewPatientForm({
  doctors,
  defaultName,
  defaultPhone,
}: {
  doctors: Doctor[];
  defaultName?: string;
  defaultPhone?: string;
}) {
  const [state, action] = useActionState<CheckInState, FormData>(
    registerAndCheckIn,
    {},
  );
  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_110px]">
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">Name</span>
          <input
            name="name"
            defaultValue={defaultName}
            required
            autoComplete="off"
            className={field}
            placeholder="Patient name"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">Age</span>
          <input
            name="age"
            type="number"
            inputMode="numeric"
            min={0}
            max={120}
            className={field}
            placeholder="Yrs"
          />
        </label>
      </div>
      <label className="block">
        <span className="mb-1 block text-sm font-semibold">Mobile number</span>
        <input
          name="phone"
          defaultValue={defaultPhone}
          required
          type="tel"
          inputMode="tel"
          className={field}
          placeholder="10-digit mobile"
        />
      </label>
      <div>
        <span className="mb-1 block text-sm font-semibold">Sex</span>
        <Choice
          name="sex"
          options={[
            ["MALE", "Male"],
            ["FEMALE", "Female"],
            ["OTHER", "Other"],
          ]}
        />
      </div>
      <div>
        <span className="mb-1 block text-sm font-semibold">
          Prescription language
        </span>
        <Choice
          name="language"
          defaultValue="TE"
          options={[
            ["TE", "తెలుగు"],
            ["HI", "हिंदी"],
            ["EN", "English"],
          ]}
        />
      </div>
      <label className="block">
        <span className="mb-1 block text-sm font-semibold">Doctor</span>
        <DoctorSelect doctors={doctors} className={field} />
      </label>
      {state.error ? (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {state.error}
        </p>
      ) : null}
      <SubmitButton
        className="w-full rounded-xl bg-trust py-4 text-base font-bold text-white"
        pendingText="Saving…"
      >
        Register, check in & print slip
      </SubmitButton>
    </form>
  );
}
