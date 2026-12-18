"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/staff/submit-button";
import { saveDischarge, type IpdState } from "../../_actions/ipd";

const FIELDS = [
  { name: "finalDiagnosis", label: "Final diagnosis", rows: 2 },
  { name: "course", label: "Course in hospital", rows: 4 },
  { name: "procedures", label: "Procedures done", rows: 2 },
  { name: "condition", label: "Condition at discharge", rows: 1, placeholder: "Stable, afebrile, ambulatory" },
  { name: "medicines", label: "Medicines to take (one per line)", rows: 4, placeholder: "Tab Paracetamol 650 mg 1-0-1 × 3 days" },
  { name: "advice", label: "Advice", rows: 3, placeholder: "Diet, activity, wound care, warning signs" },
  { name: "followUp", label: "Follow-up", rows: 1, placeholder: "Review in OPD after 7 days with reports" },
] as const;

type Values = Record<(typeof FIELDS)[number]["name"], string>;

export function DischargeForm({ admissionId, open, values }: { admissionId: string; open: boolean; values: Values }) {
  const [state, action] = useActionState<IpdState, FormData>(saveDischarge, {});
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="admissionId" value={admissionId} />
      {FIELDS.map((f) => (
        <label key={f.name} className="block">
          <span className="mb-1 block text-sm font-semibold">{f.label}</span>
          <textarea
            name={f.name}
            rows={f.rows}
            defaultValue={values[f.name]}
            placeholder={"placeholder" in f ? f.placeholder : undefined}
            className="w-full resize-y rounded-xl border border-line px-3 py-2.5 text-base outline-none focus:border-dept focus:ring-4 focus:ring-dept/15"
          />
        </label>
      ))}
      {state.error ? <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700">{state.error}</p> : null}
      <div className="flex flex-col gap-2 sm:flex-row">
        <SubmitButton name="intent" value="save" className="min-h-12 flex-1 rounded-xl border border-line bg-white font-semibold hover:bg-alabaster">
          Save draft
        </SubmitButton>
        {open ? (
          <SubmitButton name="intent" value="discharge" className="min-h-12 flex-1 rounded-xl bg-dept font-bold text-white" pendingText="Saving…">
            Save & discharge
          </SubmitButton>
        ) : null}
      </div>
    </form>
  );
}
