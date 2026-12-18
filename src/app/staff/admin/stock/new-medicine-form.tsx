"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/staff/submit-button";
import { createMedicine, type AdminState } from "../../_actions/admin";

const field =
  "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 outline-none focus:border-trust";

export function NewMedicineForm() {
  const [state, action] = useActionState<AdminState, FormData>(
    createMedicine,
    {},
  );
  return (
    <form
      action={action}
      className="space-y-3 rounded-2xl border border-line bg-white p-4"
    >
      <input
        name="name"
        required
        placeholder="Name with strength, e.g. Paracetamol 650mg"
        className={field}
      />
      <select name="form" defaultValue="Tablet" className={field}>
        {[
          "Tablet",
          "Capsule",
          "Syrup",
          "Injection",
          "Ointment",
          "Drops",
          "Sachet",
          "Inhaler",
          "Other",
        ].map((f) => (
          <option key={f}>{f}</option>
        ))}
      </select>
      <div className="grid grid-cols-2 gap-3">
        <input
          name="stock"
          required
          type="number"
          min={0}
          inputMode="numeric"
          placeholder="Opening stock"
          className={field}
        />
        <input
          name="lowStock"
          required
          type="number"
          min={0}
          inputMode="numeric"
          defaultValue={20}
          placeholder="Alert at"
          className={field}
        />
      </div>
      {state.error ? (
        <p className="text-sm font-medium text-red-600">{state.error}</p>
      ) : null}
      {state.ok ? (
        <p className="text-sm font-medium text-emerald-700">{state.ok}</p>
      ) : null}
      <SubmitButton className="w-full rounded-xl bg-dept py-3 font-bold text-white">
        Add medicine
      </SubmitButton>
    </form>
  );
}
