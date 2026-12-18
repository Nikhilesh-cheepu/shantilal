"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/staff/submit-button";
import { admitPatient, type IpdState } from "../../_actions/ipd";

const field = "h-12 w-full rounded-xl border border-line bg-white px-3 text-base outline-none focus:border-dept focus:ring-4 focus:ring-dept/15";

export function AdmitForm({
  patient,
  doctors,
  beds,
  defaultBed,
}: {
  patient: { id: string; name: string; uhid: string };
  doctors: { id: string; name: string; department: string | null }[];
  beds: { id: string; label: string }[];
  defaultBed: string;
}) {
  const [state, action] = useActionState<IpdState, FormData>(admitPatient, {});
  return (
    <form action={action} className="space-y-3 rounded-3xl border border-line bg-white p-4 shadow-sm sm:p-5">
      <input type="hidden" name="patientId" value={patient.id} />
      <p className="rounded-2xl bg-dept/10 px-4 py-3 font-bold">
        {patient.name} <span className="font-mono text-sm font-normal text-muted">· {patient.uhid}</span>
      </p>
      <label className="block">
        <span className="mb-1 block text-sm font-semibold">Consultant</span>
        <select name="doctorId" required defaultValue="" className={field}>
          <option value="" disabled>
            Choose doctor
          </option>
          {doctors.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
              {d.department ? ` — ${d.department}` : ""}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-semibold">Bed</span>
        <select name="bedId" required defaultValue={defaultBed} className={field}>
          <option value="" disabled>
            {beds.length ? "Choose a free bed" : "No free beds"}
          </option>
          {beds.map((b) => (
            <option key={b.id} value={b.id}>
              {b.label}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-semibold">Reason for admission</span>
        <textarea name="reason" required rows={3} className="w-full rounded-xl border border-line px-3 py-2.5 text-base outline-none focus:border-dept" />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <input name="attendant" placeholder="Attendant name" className={field} />
        <input name="attendantPhone" inputMode="tel" placeholder="Attendant phone" className={field} />
      </div>
      {state.error ? <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700">{state.error}</p> : null}
      <SubmitButton className="w-full rounded-2xl bg-dept py-4 text-lg font-extrabold text-white" pendingText="Admitting…">
        Admit
      </SubmitButton>
    </form>
  );
}
